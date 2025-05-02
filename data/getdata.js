'use server'
import fetchApi from "@/utils/fetchApi";
import { revalidateTag } from "next/cache";

// Xử lý gọi và cache api về công việc
export async function Task_Read_User(project) {
  let data;
  try { data = await fetchApi('/task_user', { method: 'POST', next: { tags: ["task_user"] }, cache: "force-cache", body: { source: 1, project } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Task_Read_Sub(id) {
  let data;
  try { data = await fetchApi('/task_sub', { method: 'POST',  body: { source: 1, task: id } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Task_Read_All() {
  let data;
  try { data = await fetchApi('/task_all', { method: 'POST', next: { tags: ["task_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}
export async function Re_Task_Read_All() {
  revalidateTag(`task_all`);
}
export async function Task_Read_More() {
  let data;
  try { data = await fetchApi('/task_more', { method: 'POST', body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}
export async function Task_Read_More_One(_id) {
  let data;
  try { data = await fetchApi('/task_more_one', { method: 'POST', body: { source: 1, _id } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data[0]
}
// next: { tags: [`task_more${id}`] }, cache: "force-cache",
export async function Task_Read_One(task) {
  let data;
  try { data = await fetchApi('/task_one', { method: 'POST', next: { tags: [`task_one-${task}`] }, cache: "force-cache", body: { source: 1, task } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}
export async function Task_Read_Type() {
  let data;
  try { data = await fetchApi('/task_type', { method: 'POST', cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}
export async function Re_Task_Read_User() {
  revalidateTag(`task_user`);
}

export async function Re_Task_Read_One(id) {
  revalidateTag(`task_one-${id}`);
}
export async function Re_Task_Read_More() {
  revalidateTag(`task_more`);
}
export async function Re_Task_Read_More_One(id) {
  revalidateTag(`task_more${id}`);
}
// Xử lý gọi và cache api về dự án
export async function Project_Read_User() {
  let data;
  try {
    data = await fetchApi('/project_user', { method: 'POST', next: { tags: ["project_user"] }, cache: "force-cache", body: { source: 1 } });
  } catch (error) {
    data = []
  }
  if (!data) data = []
  return data
}

export async function Re_Project_Read_User() {
  revalidateTag(`project_user`);
}

export async function Project_Read_One(project) {
  let data;
  try {
    data = await fetchApi('/project_one', { method: 'POST', next: { tags: [`project_user${project}`] }, cache: "force-cache", body: { source: 1, project } });
  } catch (error) {
    data = []
  }
  if (!data) data = []
  return data
}
export async function Re_Project_Read_One(project) {
  revalidateTag(`project_user${project}`);
}

export async function Project_Read_Task(id) {
  let data
  try {
    data = await fetchApi('/project_task', { method: 'POST', next: { tags: ["project_task"] }, cache: "force-cache", body: { source: 1, id } });
  } catch (error) { data = null }
  if (!data) data = []
  return data
}


export async function Project_Read_Status() {
  return ["In Progress", "In Review", "Rejected", "Done"]
}

// Xử lý gọi và cache api thêm
export async function Found_Read_All() {
  let data;
  try { data = await fetchApi('/found_all', { method: 'POST', next: { tags: ["found_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Re_Found_Read_All() {
  revalidateTag(`found_all`);
}


export async function Prompt_Read_All() {
  let data;
  try { data = await fetchApi('/prompt_all', { method: 'POST', next: { tags: ["prompt_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Re_Prompt_Read_All() {
  revalidateTag(`prompt_all`);
}

export async function Dep_Read_All() {
  let data;
  try { data = await fetchApi('/dep_all', { method: 'POST', next: { tags: ["dep_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function User_Read_All() {
  let data;
  try { data = await fetchApi('/users_all', { method: 'POST', next: { tags: ["user_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}
export async function Re_User_Read_All() {
  revalidateTag(`user_all`);
}

export async function Tool_Read_All() {
  let data;
  try { data = await fetchApi('/tool_all', { method: 'POST', next: { tags: ["tool_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Group_Read_All() {
  let data;
  try { data = await fetchApi('/group_all', { method: 'POST', next: { tags: ["group_all"] }, cache: "force-cache", body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Re_Group_Read_All() {
  revalidateTag(`group_all`);
}


export async function Re_Tool_Read_All() {
  revalidateTag(`tool_all`);
}


export async function Noti_Read_All() {
  let data;
  try { data = await fetchApi('/noti_all', { method: 'POST', body: { source: 1 } }) }
  catch (error) { data = [] }
  if (!data) data = []
  return data
}

export async function Re_Noti_Read_All() {
  revalidateTag(`noti_all`);
}