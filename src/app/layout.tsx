import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./system-states.css";

export const metadata:Metadata={
  title:{default:"Time To Time",template:"%s | Time To Time"},
  description:"Time To Time application foundation.",
  applicationName:"Time To Time",
  robots:{index:false,follow:false}
};

export const viewport:Viewport={width:"device-width",initialScale:1,themeColor:"#176B45"};

export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
