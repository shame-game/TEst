'use server'
import { revalidateTag } from "next/cache";

export async function dataUser() {
    let data;
    try { data = await fetch('https://api-checkin-one.vercel.app/api/user', { method: 'GET' }) 
        .then(res => res.json())
        .then(res => res.data) 
    }
    catch (error) { data = [] }
    
    if (!data) data = []
    return data
}

export async function reUser() {
    revalidateTag(`dataUse`);
}
