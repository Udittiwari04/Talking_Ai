import axios from 'axios';
import OpenAI from 'openai';
import { CoachingOptions } from './Options';
import { Assistant } from 'next/font/google';
// Lazy initialization of OpenAI client
let openai;

export const getToken = async () => {
    const result = await axios.get('/api/getToken');
    return result.data
}

export const getAIResponse = async (topic, coachingOption, msg, onChunk) => {

    console.log("getAIResponse called. Option:", coachingOption, "Topic:", topic);

    const option = CoachingOptions.find((item) => item.name === coachingOption);

    if (!option) {
        console.error("Coaching option not found:", coachingOption);
        return "Error: Internal configuration error";
    }

    const finalPrompt = option.prompt.replace("{user_topic}", topic || "general topic"); // Fallback for topic
    const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

    if (!apiKey) {
        console.error("Missing NEXT_PUBLIC_OPENROUTER_API_KEY in environment variables");
        return "Error: AI service not configured (missing API key)";
    }

    if (!openai) {
        console.log("Initializing OpenAI client...");
        openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: apiKey,
            dangerouslyAllowBrowser: true,
        });
    }

    try {
        console.log("Sending request to OpenRouter...");
        const stream = await openai.chat.completions.create({
            model: "openrouter/free", // Routes to any available free model
            messages: [
                { role: "system", content: finalPrompt },
                { role: "user", content: msg }
            ],
            stream: true,
        });

        let fullResponse = "";
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
                fullResponse += content;
                if (onChunk) {
                    onChunk(content);
                }
            }
        }
        return fullResponse;
    } catch (error) {
        console.error("Error calling AI service:", error);
        return "Error: Failed to get response from AI service";
    }
}