import Image from "next/image";
import {Button} from  "@/components/ui/button";
import {UserButton} from "@stackframe/stack"


export default function Home() {
  return (
   <div> 
    <h2> Hello World</h2>

    <Button variant="destructive"> Start Speaking</Button>
    <UserButton/>

   </div>
  );
}
