import axios from 'axios';

const API = axios.create({
  baseURL: 'http://app:8000/api', // ใช้ hostname ของ Laravel container
});

export default API;
