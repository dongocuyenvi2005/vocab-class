// Private section bundles. Only issue links after the same authorization as the lesson.
// Student profiles use Bandwing's own device codes, so verify_jwt=false for this handler.
import { createClient } from "npm:@supabase/supabase-js@2";
const url = Deno.env.get("SUPABASE_URL")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
const auth = { persistSession:false, autoRefreshToken:false };
const signer = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {auth});
const headers = {
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Cache-Control":"private, no-store",
};
const reply = (data:unknown, status=200) => Response.json(data,{headers,status});
const denied = () => reply({error:"Không thể mở đề này."},403);

Deno.serve(async req => {
  if(req.method==="OPTIONS") return new Response(null,{headers,status:204});
  if(req.method!=="POST") return reply({},405);
  try {
    const {assignment,section,code} = await req.json();
    if(typeof assignment!=="string" || !/^[0-9a-f-]{36}$/i.test(assignment) ||
       !Number.isInteger(section) || section<0 || section>3) return denied();
    const bearer=req.headers.get("authorization")||"";
    // Never pass the service role to the classroom queries.
    let lesson;
    if(typeof code==="string" && code.length>0 && code.length<=256) {
      const db=createClient(url,anon,{auth});
      const {data,error}=await db.rpc("bw_practice_material",{p_code:code,p_assignment:assignment});
      if(error) return denied();
      lesson=data;
    } else {
      if(!bearer.startsWith("Bearer ")) return denied();
      const db=createClient(url,anon,{auth,global:{headers:{Authorization:bearer}}});
      const {data:user,error:failure}=await db.auth.getUser(bearer.slice(7));
      if(failure||!user.user) return denied();
      const {data,error}=await db.from("bw_practice_assignments")
        .select("title,skill,sections").eq("id",assignment).single();
      if(error) return denied();
      lesson=data;
    }
    const match=/^Cambridge IELTS (1[5-9]|2[01]) · Test ([1-4])$/.exec(lesson?.title);
    const part=lesson?.sections?.[section];
    if(!match || !["reading","listening"].includes(lesson?.skill) ||
       !/^[a-f0-9]{16}$/.test(part?.edition)) return denied();
    const path=`v1/${match[1]}/${match[2]}/${lesson.skill}-${section+1}-${part.edition}.bin`;
    const {data,error}=await signer.storage.from("bw-cambridge").createSignedUrl(path,600);
    if(error || !data?.signedUrl) return reply({error:"Chưa tải được trang đề."},503);
    return reply({url:data.signedUrl});
  } catch {return denied()}
});
