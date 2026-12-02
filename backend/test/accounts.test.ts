import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash, randomBytes} from 'node:crypto';
import {createApp} from '../src/app.js';
import {loadAccounts} from '../src/accounts.js';
import {FileOfficeRepository} from '../src/repositories/offices.js';

test('Las claves individuales autorizan por rol y atribuyen la edición', async () => {
  const records = ['lector','editor'].map(rol => {
    const key = randomBytes(32).toString('hex');
    return {key, account:{usuario:rol,rol,sha256:createHash('sha256').update(key).digest('hex')}};
  });
  const accounts = loadAccounts(JSON.stringify(records.map(record => record.account)));
  const inventory = await new FileOfficeRepository().list();
  let actor: string | undefined;
  const server = createApp({
    list:async()=>inventory,
    update:async(_id,feature,user)=>{actor=user;return feature;}
  },[],{accounts}).listen(0,'127.0.0.1');
  try {
    await new Promise<void>(resolve => server.once('listening',resolve));
    const addr=server.address(); assert.ok(addr && typeof addr !== 'string');
    const office=inventory.features[0];
    for (const record of records) {
      const response=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/offices/'+office.properties.codigo_provisional,{
        method:'PUT',headers:{Authorization:'Bearer '+record.key,'Content-Type':'application/json'},body:JSON.stringify(office)
      });
      assert.equal(response.status,record.account.rol==='lector'?403:200);
    }
    assert.equal(actor,'editor');
  } finally {server.close();}
});
