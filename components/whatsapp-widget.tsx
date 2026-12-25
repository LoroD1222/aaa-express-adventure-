import Image from "next/image";
import { asset, whatsapp } from "@/lib/site";
import "./whatsapp-widget.css";

export function WhatsAppWidget() {
  const href = whatsapp();

  return (
    <aside className="whatsapp-widget" aria-label="WhatsApp contact">
      <a className="whatsapp-widget-prompt" href={href} target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">💬</span> Chat with us
      </a>
      <a
        className="whatsapp-widget-button"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with AAA Express Adventure on WhatsApp"
      >
        <Image src={asset("96:1284", "whatsapp", "svg")} alt="" width={36} height={36} unoptimized />
      </a>
    </aside>
  );
}
