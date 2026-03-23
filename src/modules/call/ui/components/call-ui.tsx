import { StreamTheme, useCall } from "@stream-io/video-react-sdk";
import { useState } from "react";
import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
    meetingName: string;
};

export const CallUI = ({ meetingName }: Props) => {
    const call = useCall();
    const [show, setShow] = useState<"lobby" | "call" | "ended">("lobby");
    const [isJoining, setIsJoining] = useState(false);

    const handleJoin = async () => {
        if(!call || isJoining || show !== "lobby") return;

        setIsJoining(true);
        try {
            await call.join();
            setShow("call");
        } catch (error) {
            if (error instanceof Error && error.message.includes("call.join() shall be called only once")) {
                setShow("call");
                return;
            }
            console.error("[CALL_JOIN_ERROR]", error);
        } finally {
            setIsJoining(false);
        }
    };

    const handleLeave = () => {
        if(!call) return;

        call.endCall();
        setShow("ended");
    };

    return (
        <StreamTheme className="h-full">
            {show === "lobby" && <CallLobby onJoin={handleJoin} isJoining={isJoining} />}
            {show === "call" && <CallActive onLeave={handleLeave} meetingName={meetingName} />}
            {show === "ended" && <CallEnded />}
        </StreamTheme>
    )
}
