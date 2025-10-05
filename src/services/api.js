import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_BASE_HEADER_TOKEN}`,
  },
  timeout: 10000,
})

export const client = {
  get: (path, queryParams) => {
    return api.get(path, queryParams)
  },
  post: (path, body, queryParams, setProgress = null) => {
    return api.post(path, body, queryParams, setProgress)
  },
  put: (path, body, queryParams, setProgress = null) => {
    return api.put(path, body, queryParams, setProgress)
  },
  delete: (path, queryParams, setProgress = null) => {
    return api.delete(path, queryParams, setProgress)
  },
}
