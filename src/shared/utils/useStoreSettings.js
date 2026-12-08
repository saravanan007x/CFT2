import { useEffect, useState } from "react";
import { getStorefrontSettings } from "@/features/admin/api/storefront";
export function useStoreSettings() { const [settings,setSettings]=useState({}); useEffect(()=>{let live=true;getStorefrontSettings().then(v=>{if(live)setSettings(v||{});}); return()=>{live=false;};},[]); return settings; }
