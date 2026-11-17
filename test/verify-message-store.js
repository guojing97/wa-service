const assert = require('assert');
const messageStore = require('../src/services/messageStore');

async function testMessageStore() {
  console.log('🧪 Testing MessageStore...');

  // Test 1: Save and retrieve message by object key
  const mockKey = {
    remoteJid: '6285803107045@s.whatsapp.net',
    id: 'TEST_MSG_12345',
    fromMe: true,
  };
  const mockPayload = {
    conversation: 'Halo, ini pesan verifikasi!',
  };

  const saved = messageStore.saveMessage(mockKey, mockPayload);
  assert.strictEqual(saved, true, 'Save should return true');

  const retrieved = await messageStore.getMessage(mockKey);
  assert.deepStrictEqual(retrieved, mockPayload, 'Retrieved message should match payload');
  console.log('✅ Test 1 passed: Save and retrieve message by object key');

  // Test 2: Retrieve with string ID
  const retrievedById = await messageStore.getMessage('TEST_MSG_12345');
  assert.deepStrictEqual(retrievedById, mockPayload, 'Retrieved message by string ID should match');
  console.log('✅ Test 2 passed: Retrieve with string ID');

  // Test 3: Save full WebMessageInfo format (with nested .message)
  const mockWebMsgInfo = {
    key: { remoteJid: '628123456789@s.whatsapp.net', id: 'TEST_WEB_INFO' },
    message: { extendedTextMessage: { text: 'Nested message text' } },
  };
  messageStore.saveMessage(mockWebMsgInfo.key, mockWebMsgInfo);
  const retrievedNested = await messageStore.getMessage(mockWebMsgInfo.key);
  assert.deepStrictEqual(retrievedNested, mockWebMsgInfo.message, 'Should extract .message from WebMessageInfo');
  console.log('✅ Test 3 passed: Save and retrieve nested WebMessageInfo');

  // Test 4: Missing message returns undefined safely without error
  const missing = await messageStore.getMessage({ id: 'NON_EXISTENT_KEY' });
  assert.strictEqual(missing, undefined, 'Missing message should return undefined');
  console.log('✅ Test 4 passed: Missing message returns undefined safely');

  // Test 5: msgRetryCounterCache interface
  assert.strictEqual(typeof messageStore.msgRetryCounterCache.get, 'function');
  assert.strictEqual(typeof messageStore.msgRetryCounterCache.set, 'function');
  assert.strictEqual(typeof messageStore.msgRetryCounterCache.del, 'function');
  messageStore.msgRetryCounterCache.set('retry_test', 1);
  assert.strictEqual(messageStore.msgRetryCounterCache.get('retry_test'), 1);
  messageStore.msgRetryCounterCache.del('retry_test');
  assert.strictEqual(messageStore.msgRetryCounterCache.get('retry_test'), undefined);
  console.log('✅ Test 5 passed: msgRetryCounterCache interface matches Baileys contract');

  // Test 6: getStats
  const stats = messageStore.getStats();
  assert.ok(stats.messages.keysCount >= 2, 'Stats should reflect cached messages');
  console.log('✅ Test 6 passed: Stats reporting works correctly', stats);

  console.log('\n🎉 ALL MESSAGE STORE TESTS PASSED SUCCESSFULLY!\n');
}

testMessageStore().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
