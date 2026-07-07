import { MessageScrollerVisibility } from "@/components/message-scroll-demo"
import { Button } from "@/components/ui/button"
import { MessageScrollerProvider } from "@/components/ui/message-scroller"

export default function Page() {
  return (
    <div className="flex min-h-svh max-h-screen overflow-hidden justify-center bg-background/20 ">
      <MessageScrollerVisibility />
    </div>
  )
}
