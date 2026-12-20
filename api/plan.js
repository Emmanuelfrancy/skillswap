import {createModelResponse,errorResponse,clean,rateLimited} from './_openai.js';

const planSchema={type:'object',additionalProperties:false,required:['title','summary','days'],properties:{title:{type:'string'},summary:{type:'string'},days:{type:'array',items:{type:'object',additionalProperties:false,required:['title','objective','practice','minutes'],properties:{title:{type:'string'},objective:{type:'string'},practice:{type:'string'},minutes:{type:'integer'}}}}}};
export async function POST(request){
  if(rateLimited(request,'plan',5,60_000))return Response.json({error:'RATE_LIMITED',message:'Please wait a little before building another plan.'},{status:429});
  try{
    const body=await request.json();const skill=clean(body.skill,80);const goal=clean(body.goal,400);const language=clean(body.language||'English',50);const minutes=Math.min(60,Math.max(5,Number(body.minutesPerDay)||15));const level=clean(body.level||'beginner',40);
    if(!skill)return Response.json({error:'SKILL_REQUIRED',message:'Add a skill name to create a plan.'},{status:400});
    const instructions=`You are SkillSheet, a patient and practical learning coach. Create an achievable 30-day beginner curriculum for one learner. Make one concise lesson per calendar day. Build in review and catch-up days. Each activity must fit the stated daily minutes. Match the requested language. Do not promise mastery in 30 days; describe a realistic milestone. For physical, food, electrical, financial, or other risk-bearing skills, keep beginner activities low risk and recommend qualified supervision when appropriate. Return exactly 30 days in the required JSON structure.`;
    const input=`Create a 30-day learning plan. Skill: ${skill}. Goal: ${goal||`Learn the foundations of ${skill}.`}. Level: ${level}. Time: ${minutes} minutes each day. Language: ${language}. Make day 1 easy to begin today and day 30 a realistic demonstration or reflection.`;
    const output=await createModelResponse({instructions,input,text:{format:{type:'json_schema',name:'skillsheet_30_day_plan',strict:true,schema:planSchema}},maxOutputTokens:6500});
    const plan=JSON.parse(output);if(!Array.isArray(plan.days)||plan.days.length!==30)return Response.json({error:'INCOMPLETE_PLAN',message:'The coach returned an incomplete plan. Try again.'},{status:502});
    plan.days=plan.days.map((day,index)=>({...day,day:index+1,minutes:Math.min(60,Math.max(5,Number(day.minutes)||minutes))}));
    return Response.json(plan,{headers:{'Cache-Control':'no-store'}});
  }catch(error){if(error instanceof SyntaxError)return Response.json({error:'INVALID_PLAN',message:'The coach returned an unreadable plan. Try again.'},{status:502});return errorResponse(error);}
}
