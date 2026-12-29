import { Suspense } from "react";
import { CaroRoomPage } from "@/presentation/pages/CaroRoomPage";

interface RoomRouteProps {
  params: { code: string };
}

export default function Page({ params }: RoomRouteProps) {
  return (
    <Suspense fallback={null}>
      <CaroRoomPage roomCode={decodeURIComponent(params.code).toUpperCase()} />
    </Suspense>
  );
}
