import axios from "axios";

export async function createCalendar(name) {
    let url = process.env.GSCRIPT_BASE_URL + "?a=create-calendar";
    let data = { name };
    let response = await axios.post(url, data);
    return response.data.data.calendarId;
}

export async function editCalendar(id, newName) {
    let url = process.env.GSCRIPT_BASE_URL + "?a=edit-calendar";
    let data = { id, newName };
    let response = await axios.post(url, data);
    return response.data;
}

export async function deleteCalendar(id) {
    let url = process.env.GSCRIPT_BASE_URL + "?a=delete-calendar";
    let data = { id };
    let response = await axios.post(url, data);
    return response.data;
}

export async function createEvent({ calendarId, title, description, startDate, endDate }) {
    let url = process.env.GSCRIPT_BASE_URL + "?a=create-event";
    let data = { calendarId, title, description, startDate, endDate };
    let response = await axios.post(url, data);
    return response.data;
}