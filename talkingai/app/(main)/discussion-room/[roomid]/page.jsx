"use client"
import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import { api } from "@/convex/_generated/api";
import { CoachingExpert } from "@/services/Options";
import Image from "next/image";
import { UserButton } from "@stackframe/stack";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { getToken, getAIResponse } from "@/services/GlobalServices";
import { Loader2 } from "lucide-react";


// const RecordRTC = dynamic(()=>import("recordrtc"),{ssr: false});
function DiscussionRoom() {
  const { roomid } = useParams();

  const DiscussionRoomData = useQuery(
    api.DiscussionRoom.GetDiscussionRoom,
    { id: roomid }
  );
  const [loading, setLoading] = useState(false);
  const [expert, setExpert] = useState();
  const [enableMic, setEnableMic] = useState(false);
  let recorder = useRef(null)
  let silenceTimeout = useRef(null);
  let texts = useRef({});


  const [finalTranscript, setFinalTranscript] = useState("");
  const [partialTranscript, setPartialTranscript] = useState("");
  const [conversation, setConversation] = useState([]);

  const realtimeTranscriber = useRef(null);
  const audioQueue = useRef([]);

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const chatContainerRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [conversation, streamingContent]);

  useEffect(() => {
    if (DiscussionRoomData) {
      const Expert = CoachingExpert.find(
        (item) => item.name === DiscussionRoomData.expertName
      );

      console.log(Expert);
      setExpert(Expert);
    }
  }, [DiscussionRoomData]);

  const connectTOServer = async () => {
    setEnableMic(true);
    setLoading(true);
    audioQueue.current = []; // Reset queue

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
      await audioContext.resume();
      const sampleRate = audioContext.sampleRate;
      console.log("Audio Sample Rate:", sampleRate);

      const source = audioContext.createMediaStreamSource(stream);
      // Buffer size 1024 = ~64ms latency @ 16kHz (better for streaming)
      const processor = audioContext.createScriptProcessor(1024, 1, 1);

      source.connect(processor);
      processor.connect(audioContext.destination);

      // Get token with the correct sample rate if needed, or just standard token
      const tokenObj = await getToken();
      console.log("Token received:", tokenObj);

      const encodedToken = encodeURIComponent(tokenObj.token);

      // Construct WebSocket URL with dynamic sample rate for V3 Universal Streaming
      const socket = new WebSocket(
        `wss://streaming.assemblyai.com/v3/ws?sample_rate=${sampleRate}&encoding=pcm_s16le&token=${encodedToken}`
      );

      realtimeTranscriber.current = socket;
      setLoading(false);
      socket.onopen = () => {
        console.log("AssemblyAI connected");
        setFinalTranscript("");
        setPartialTranscript("");

        // Send any queued audio
        if (audioQueue.current.length > 0) {
          console.log(`Flushing ${audioQueue.current.length} queued chunks`);
          audioQueue.current.forEach(chunk => socket.send(chunk));
          audioQueue.current = [];
        }
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        // console.log("Socket message:", data);

        // Handle V3 Universal Streaming JSON format
        if (data.transcript) {

          console.error("DEBUG: End of turn detected. Transcript:", data.transcript);

          if (data.message_type === 'FinalTranscript' || data.end_of_turn) { // AssemblyAI V3 uses `end_of_turn` for final transcripts
            const userMsg = data.transcript;
            setConversation(prev => [...prev, { role: "user", content: userMsg }]);
            setFinalTranscript(prev => (prev ? prev + " " : "") + data.transcript);
            setPartialTranscript("");

            const topic = DiscussionRoomData?.topic || "General";
            const optionName = DiscussionRoomData?.coachingOption || "Lecture on Topic";

            // Start AI response flow
            setIsStreaming(true);
            setStreamingContent("");

            console.error("DEBUG: Calling AI with:", { topic, option: optionName, msg: userMsg });

            getAIResponse(topic, optionName, userMsg, (chunk) => {
              setStreamingContent(prev => prev + chunk);
            }).then(resp => {
              console.error("DEBUG: AI Response complete:", resp);
              setConversation(prev => [...prev, { role: "assistant", content: resp }]);
              setIsStreaming(false);
              setStreamingContent("");
            }).catch(err => {
              console.error("DEBUG: AI Response Error:", err);
              setIsStreaming(false);
            });
          } else {
            // For partial transcripts, just update the partialTranscript state
            setPartialTranscript(data.transcript);
          }
        } else if (data.message_type === "SessionBegins") {
          console.log("Session started successfully:", data);
        }
      };

      socket.onerror = (error) => {
        console.error("AssemblyAI WebSocket error:", error);
      };

      socket.onclose = (event) => {
        console.log("AssemblyAI WebSocket closed:", event.code, event.reason);
        setEnableMic(false);
      };

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Force Little Endian using DataView
        const buffer = new ArrayBuffer(inputData.length * 2);
        const view = new DataView(buffer);
        let maxVal = 0;

        for (let i = 0; i < inputData.length; i++) {
          // Clamp and scale
          const s = Math.max(-1, Math.min(1, inputData[i]));
          // Convert to 16-bit PCM
          const pcm = s < 0 ? s * 0x8000 : s * 0x7FFF;
          // Write as Little Endian
          view.setInt16(i * 2, pcm, true);

          if (Math.abs(pcm) > maxVal) maxVal = Math.abs(pcm);
        }

        // Log volume occasionally to check mic input
        if (Math.random() < 0.05) {
          console.log("Mic Volume (Max PCM):", maxVal);
        }

        if (realtimeTranscriber.current?.readyState === WebSocket.OPEN) {
          // If queue has items (unexpected race condition), flush them first
          if (audioQueue.current.length > 0) {
            audioQueue.current.forEach(chunk => realtimeTranscriber.current.send(chunk));
            audioQueue.current = [];
          }

          realtimeTranscriber.current.send(buffer);
        } else if (realtimeTranscriber.current?.readyState === WebSocket.CONNECTING) {
          // Buffer valid audio while connecting
          console.log("Buffering audio chunk...");
          audioQueue.current.push(buffer);
        } else {
          console.warn("WebSocket not open/connecting. State:", realtimeTranscriber.current?.readyState);
        }
      };

      // Store cleanup function
      recorder.current = {
        stopRecording: () => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.close();
          }
          processor.disconnect();
          source.disconnect();
          if (audioContext.state !== 'closed') {
            audioContext.close();
          }
          stream.getTracks().forEach(track => track.stop());
        }
      };

    } catch (err) {
      console.error("Error connecting:", err);
      setEnableMic(false);
    }
  };

  const disconnect = (e) => {
    e.preventDefault();
    setLoading(true);
    if (recorder.current) {
      recorder.current.stopRecording();
      recorder.current = null;
    }
    setEnableMic(false);
    setLoading(false);
  };


  return (<div className="-mt-12">

    <h2 className="text-lg font-bold">{DiscussionRoomData?.coachingOption}</h2>

    <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-10">
      <div className="lg:col-span-3">
        <div className=" h-[60vh] bg-secondary rounded-4xl flex flex-col items-center justify-center relative  ">
          <Image src={expert?.avatar} alt='Avatar' width={200}
            height={200} className='h-[80px] w-[80px] animate-pulse rounded-full object-cover' />
          <h2>{expert?.name}</h2>

          <div className="p-5 bg-gray-200 px-10 rounded-lg absolute bottom-10  right-10 ">
            <UserButton />
          </div>

        </div>
        <div className='mt-5 flex items-center justify-center'>
          {!enableMic ? <Button onClick={connectTOServer} disabled={loading}>  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Connect</Button> :
            <Button variant="destructive" onClick={disconnect} disabled={loading}>   {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Disconnect</Button>}
        </div>

        {/* Transcription Display Area */}
        <div className="mt-5 p-5 border rounded-xl bg-gray-50 min-h-[100px] shadow-sm">
          <h3 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">Live Transcription</h3>
          <p className="text-gray-800 text-lg leading-relaxed">
            {console.log(finalTranscript)}
            {finalTranscript}
            <span className="text-gray-400 italic ml-1">{partialTranscript}</span>
          </p>
        </div>
      </div>
      <div>
        <div className=" h-[60vh] bg-secondary rounded-4xl flex flex-col relative overflow-hidden p-6"  >
          <h2 className="text-xl font-bold mb-4 border-b pb-2">Chat Section</h2>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2" ref={chatContainerRef}>
            {conversation.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-200 text-gray-800 rounded-tl-none'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isStreaming && (
              <div className="flex justify-start">
                <div className="max-w-[85%] p-3 rounded-2xl bg-gray-200 text-gray-800 rounded-tl-none animate-pulse">
                  {streamingContent || <span className="flex gap-1"><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span><span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span></span>}
                </div>
              </div>
            )}
          </div>
        </div>
        <h2 className="mt-4 text-gray-400 text-sm ">At  the end of your conversation we will automatically generate feedback/notes.</h2>
      </div>
    </div>
  </div>)
}

export default DiscussionRoom;
