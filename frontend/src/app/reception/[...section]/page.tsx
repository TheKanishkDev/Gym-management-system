import { DemoPage } from "@/features/demo/demo-pages";
export default async function Page({params}:{params:Promise<{section:string[]}>}){const {section}=await params;return <DemoPage role="receptionist" section={section.join("/")}/>}
