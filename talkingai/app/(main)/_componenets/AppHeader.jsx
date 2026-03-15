import React from 'react'
import Image from 'next/image';
import { UserButton } from '@stackframe/stack';


function AppHeader(){
    return (
        <div className='p-4 shadow-sm flex justify-between item-center '>
          <Image src={'/logo.svg'} alt="logo" width={50} height={50}/>

          <UserButton/>
        </div>
    )
}

export default AppHeader;