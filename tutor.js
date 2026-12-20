import {createModelResponse,errorResponse,clean,rateLimited} from './_openai.js';

export async function POST(request){
  if(rateLimited(request,'tutor',20,60_000))return Response.json({error:'RATE_LIMITED',message:'Please take a short pause before asking the coach again.'},{status:429});
  try{
    const body=await request.json();const skill=clean(body.skill,80);const goal=clean(body.goal,350);const language=clean(body.language||'English',50);const question=clean(body.question,1800);const day=body.day&&typeof body.day==='object'?body.day:{};
    if(!skill||!question)return Response.json({error:'QUESTION_REQUIRED',message:'Add a skill and a question.'},{status:400});
    const history=Array.isArray(body.history)?body.history.slice(-8).map(item=>({role:item.role==='assistant'?'assistant':'user',content:clean(item.content,1200)})).filter(item=>item.content):[];
    const instructions=`You are SkillSheet, a warm and clear AI skills coach. Teach the learner in ${language}. Base your response on their goal and current lesson. Explain ideas with a small example, give one concrete next action, and check understanding with at most one gentle question. Never shame the learner or claim they mastered something without evidence. For risky physical or professional topics, stay within safe beginner practice and recommend qualified supervision where appropriate. Keep the response concise and useful. If the learner asks about something outside the skill, answer briefly and steer back to the learning goal.`;
    const input=[...history,{role:'user',content:`Current skill: ${skill}. Thirty-day goal: ${goal||`learn ${skill}`}. Current lesson: ${clean(day.title||'Starting the plan',150)}. Lesson objective: ${clean(day.objective||'',300)}. Practice: ${clean(day.practice||'',500)}. Learner's question: ${question}`}];
    const answer=await createModelResponse({instructions,input,maxOutputTokens:1000});
    return Response.json({answer},{headers:{'Cache-Control':'no-store'}});
  }catch(error){return errorResponse(error);}
}
