import { React } from 'react';
import AppHeader from '@/app/(main)/_componenets/AppHeader'

function DashboardLayout({children}){

    return (
    <div>

        <AppHeader/>

        <div className='p-10 mt-10  md:px-20 lg:px-32 xl:px-54 2xl:px-72'>
            {children}
        </div>
       
    </div>)
}

export default DashboardLayout;