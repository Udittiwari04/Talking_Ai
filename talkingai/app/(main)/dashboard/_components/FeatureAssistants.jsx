"use client";
import React from "react";
import { useUser } from "@stackframe/stack";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CoachingOptions, ExpertsList } from "@/services/Options";
import { BlurFade } from "@/components/ui/blur-fade"
import UserInputDialog from "./UserInputDialog";
function FeatureAssistants() {
  const user = useUser();

  return (
    <div className="p-6"> 

      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="font-medium text-gray-500">My Workspace</h2>
          <h2 className="text-3xl font-bold">
            Welcome back, {user?.displayName || "User"}
          </h2>
        </div>
        <Button>Profile</Button>
      </div>

      {/* GRID */}
      <div className="
        grid 
        grid-cols-2 
        sm:grid-cols-3 
        md:grid-cols-4 
        lg:grid-cols-5 
        gap-6
        place-items-center
      ">
        {CoachingOptions.map((option, index) => (
          <div
            key={index}
            className="
              flex flex-col items-center justify-center
              p-5 rounded-2xl
              hover:bg-gray-100
              bg-secondary
              cursor-pointer
              transition
              hover:scale-105
              w-[140px]
            "
          ><BlurFade>
            <UserInputDialog coachingOption={option}>
            <Image
              src={option.icon}
              alt={option.name}
              width={80}
              height={80}
              className="hover:rotate-6 cursor-pointer transition-all object-contain mb-3"
            />
          

            <h2 className="text-sm font-medium text-center">
              {option.name}
            </h2>
            </UserInputDialog>
              </BlurFade>
              
          </div>
        ))}
      </div>

    </div>
  );
}

export default FeatureAssistants;
