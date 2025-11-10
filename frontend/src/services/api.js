// src/services/api.js
const API_BASE = 'http://localhost:8000';

export const contentAPI = {
  // ดึงข้อมูลตามหมวดหมู่
  async getContentsByCategory(category) {
    const endpoint = category === 'story' ? 'fairy_tails' : 'articles';
    const response = await fetch(`${API_BASE}/api/contents/${endpoint}`);
    if (!response.ok) throw new Error('Failed to fetch contents');
    const data = await response.json();
    
    // แปลง Schema ให้ตรงกับที่ Frontend ใช้
    return data.map(item => ({
      _id: item._id,
      title: item.title,
      description: item.text?.substring(0, 200) + '...' || '', // ใช้ 200 ตัวอักษรแรกเป็น description
      content_text: item.text, // เก็บเนื้อหาเต็มสำหรับ Chatbot
      audio_link: item.audio_link,
      image_url: this.getImageFromTags(item.tags), // สร้าง image จาก tags
      tags: item.tags || [],
      created_at: item.create_at,
      updated_at: item.updated_at,
      category: category // เพิ่ม category
    }));
  },

  // สร้าง placeholder image จาก tags
  getImageFromTags(tags = []) {
    const colors = {
      'นิทาน': '4299e1/ffffff',
      'fairy tails': '10b981/ffffff',
      'บทความ': '8b5cf6/ffffff',
      'article': 'f59e0b/ffffff',
      'default': '6366f1/ffffff'
    };
    
    const tag = tags[0]?.toLowerCase() || 'default';
    const colorKey = Object.keys(colors).find(k => tag.includes(k)) || 'default';
    const color = colors[colorKey];
    const text = encodeURIComponent(tags[0] || 'PleaseSleep');
    
    return `https://via.placeholder.com/400x300/${color}?text=${text}`;
  },

  // ดึงข้อมูลทั้งหมด (รวมทุกหมวด)
  async getAllContents() {
    const [stories, articles] = await Promise.all([
      this.getContentsByCategory('story'),
      this.getContentsByCategory('article')
    ]);
    
    return [...stories, ...articles];
  },

  // ดึงรายละเอียดเฉพาะ
  async getContentById(category, id) {
    const endpoint = category === 'story' ? 'fairy_tails' : 'articles';
    const response = await fetch(`${API_BASE}/api/contents/${endpoint}/${id}`);
    if (!response.ok) throw new Error('Content not found');
    const data = await response.json();
    
    return {
      _id: data._id,
      title: data.title,
      description: data.text?.substring(0, 200) + '...' || '',
      content_text: data.text,
      audio_link: data.audio_link,
      image_url: this.getImageFromTags(data.tags),
      tags: data.tags || [],
      created_at: data.create_at,
      updated_at: data.updated_at,
      category: category
    };
  }
};

export default API_BASE;