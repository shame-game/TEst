export default async function createFolder(name, parentId) {
    let url = process.env.CREATE_FOLDER + `?p=${parentId}&f=${name}`;
    let response = await fetch(url)
    response = await response.json()
    return response
}