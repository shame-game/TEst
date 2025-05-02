import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import Client from './index'

export const dynamic = 'force-dynamic';

export default async function Page({ params }) {
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get("dm_id");
    const token = tokenCookie?.value ?? null;
    const { task } = await params
    let user = null;
    if (token) {
        try {
            user = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            console.error("Token verification error:", error);
        }
    }
    return <Client id={task} token={token} user={user} />;
}
