// 测试后端服务连通性
const http = require('http');

const testEndpoints = [
  'http://10.159.244.56:8080/api/auth/me',
  'http://10.159.244.56:8080/api/system/resources'
];

async function testEndpoint(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      console.log(`✅ ${url} - 状态码: ${res.statusCode}`);
      resolve(true);
    });
    
    req.on('error', (error) => {
      console.log(`❌ ${url} - 错误: ${error.message}`);
      resolve(false);
    });
    
    req.setTimeout(5000, () => {
      console.log(`⏰ ${url} - 请求超时`);
      req.destroy();
      resolve(false);
    });
  });
}

async function testAll() {
  console.log('开始测试后端服务连通性...');
  let allPassed = true;
  
  for (const endpoint of testEndpoints) {
    const passed = await testEndpoint(endpoint);
    if (!passed) allPassed = false;
  }
  
  if (allPassed) {
    console.log('🎉 所有后端服务测试通过！');
  } else {
    console.log('⚠️  部分后端服务无法访问，请检查网络连接和后端服务状态');
  }
}

testAll();