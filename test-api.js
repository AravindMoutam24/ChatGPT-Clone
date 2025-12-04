// Simple test script to debug the API
async function testAPI() {
  try {
    console.log('Testing API...');
    
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: 'Hello, how are you?' }
        ],
        threadId: 'test-thread',
      }),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      console.error('No response body');
      return;
    }

    let fullResponse = '';
    const decoder = new TextDecoder();

    console.log('Reading stream...');
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      console.log('Chunk received:', chunk);
      fullResponse += chunk;
    }

    console.log('Full response:', fullResponse);
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testAPI();
