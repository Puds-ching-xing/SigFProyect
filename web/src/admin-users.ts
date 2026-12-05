import type {EditorUser} from './auth';

type Request=(path:string,method?:string,body?:unknown)=>Promise<any>;
const label=(text:string,input:HTMLElement)=>{const node=document.createElement('label');node.textContent=text;node.append(input);return node};
const button=(text:string,action:()=>void)=>{const node=document.createElement('button');node.type='button';node.textContent=text;node.onclick=action;return node};
const input=(type:string,placeholder='')=>{const node=document.createElement('input');node.type=type;node.placeholder=placeholder;return node};

export async function openUsers(request:Request,selfId:string){
 const dialog=document.createElement('dialog');dialog.className='auth-dialog admin-dialog';
 const heading=document.createElement('header');heading.className='admin-heading';
 const headingCopy=document.createElement('div');const title=document.createElement('h2');title.textContent='Gestión de usuarios';const subtitle=document.createElement('p');subtitle.textContent='Cuentas del atlas, roles y acceso.';headingCopy.append(title,subtitle);
 heading.append(headingCopy,button('Cerrar',()=>dialog.close()));
 const notice=document.createElement('p');notice.className='admin-notice';notice.setAttribute('role','status');
 const summary=document.createElement('p');summary.className='admin-summary';
 const createForm=document.createElement('form');createForm.className='admin-create';
 const newName=input('text','Nombre de usuario');newName.required=true;newName.pattern='[a-zA-Z0-9._-]{3,40}';newName.autocomplete='off';
 const newPassword=input('password','Mínimo 12 caracteres');newPassword.required=true;newPassword.minLength=12;newPassword.maxLength=128;newPassword.autocomplete='new-password';
 const newRole=document.createElement('select');for(const [value,text] of [['visitor','Visitante'],['editor','Editor']]){const option=document.createElement('option');option.value=value;option.textContent=text;newRole.append(option)}
 const create=document.createElement('button');create.textContent='Crear cuenta';create.className='admin-primary';createForm.append(label('Usuario',newName),label('Contraseña inicial',newPassword),label('Rol',newRole),create);
 const explanation=document.createElement('p');explanation.className='admin-explanation';explanation.textContent='Las contraseñas se guardan protegidas. Podés restablecerlas, pero no leerlas.';
 const search=input('search','Buscar usuario');search.className='admin-search';search.setAttribute('aria-label','Buscar usuario');
 const list=document.createElement('div');list.className='admin-list';
 dialog.append(heading,notice,createForm,explanation,search,summary,list);document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
 let accounts:EditorUser[]=[];
 const message=(text:string,error=false)=>{notice.textContent=text;notice.classList.toggle('admin-notice--error',error)};
 const run=async(action:()=>Promise<unknown>,success:string)=>{try{await action();message(success);await load()}catch(error){message((error as Error).message,true)}};
 const editDialog=(account:EditorUser)=>{
  const editor=document.createElement('dialog');editor.className='auth-dialog admin-edit-dialog';
  const title=document.createElement('h2');title.textContent=`Editar ${account.username}`;
  const form=document.createElement('form');form.className='admin-edit-form';
  const username=input('text');username.value=account.username;username.required=true;username.pattern='[a-zA-Z0-9._-]{3,40}';
  const role=document.createElement('select');for(const [value,text] of [['visitor','Visitante'],['editor','Editor']]){const option=document.createElement('option');option.value=value;option.textContent=text;role.append(option)}role.value=account.role;
  const password=input('password','Dejar vacío para conservarla');password.minLength=12;password.maxLength=128;password.autocomplete='new-password';
  const actions=document.createElement('div');actions.className='admin-edit-actions';const save=document.createElement('button');save.textContent='Guardar cambios';save.className='admin-primary';actions.append(save,button('Cancelar',()=>editor.close()));
  const hint=document.createElement('p');hint.className='admin-explanation';hint.textContent='Cambiar el rol o la contraseña cerrará las sesiones activas de esta cuenta.';
  form.append(label('Usuario',username),label('Rol',role),label('Nueva contraseña',password),hint,actions);editor.append(title,form);document.body.append(editor);editor.onclose=()=>editor.remove();editor.showModal();
  form.onsubmit=async event=>{event.preventDefault();const changes:Record<string,unknown>={};if(username.value.trim()!==account.username)changes.username=username.value.trim();if(role.value!==account.role)changes.role=role.value;if(password.value)changes.password=password.value;if(!Object.keys(changes).length){editor.close();return}save.disabled=true;await run(()=>request(`/api/v1/users/${encodeURIComponent(account.id)}`,'PATCH',changes),`Cuenta de ${account.username} actualizada`);save.disabled=false;if(!notice.classList.contains('admin-notice--error'))editor.close()};
 };
 const render=()=>{
  list.replaceChildren();const filtered=accounts.filter(account=>account.username.toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()));summary.textContent=`${accounts.length} cuentas · ${accounts.filter(a=>a.role==='editor'&&a.active).length} editores activos · ${filtered.length} visibles`;
  for(const account of filtered){const row=document.createElement('div');row.className='admin-row';const identity=document.createElement('div');identity.className='admin-identity';const name=document.createElement('strong');name.textContent=account.username;const meta=document.createElement('span');meta.textContent=`${account.role==='admin'?'Administrador':account.role==='editor'?'Editor':'Visitante'} · ${account.active?'Activo':'Inactivo'} · Desde ${new Date(account.createdAt).toLocaleDateString('es-BO')}`;identity.append(name,meta);row.append(identity);
   if(account.id===selfId){const own=document.createElement('span');own.className='admin-own';own.textContent='Tu cuenta · protegida';row.append(own)}else{const actions=document.createElement('div');actions.className='admin-row-actions';actions.append(button('Editar',()=>editDialog(account)),button(account.active?'Desactivar':'Reactivar',()=>{void run(()=>request(`/api/v1/users/${encodeURIComponent(account.id)}`,'PATCH',{active:!account.active}),`Cuenta de ${account.username} ${account.active?'desactivada':'reactivada'}`)}),button('Eliminar',()=>{if(!window.confirm(`¿Eliminar definitivamente a ${account.username} y sus favoritos?`))return;void run(()=>request(`/api/v1/users/${encodeURIComponent(account.id)}`,'DELETE'),`Cuenta de ${account.username} eliminada`)}));row.append(actions)}list.append(row)
  }
  if(!filtered.length){const empty=document.createElement('p');empty.className='admin-empty';empty.textContent='No hay cuentas que coincidan con la búsqueda.';list.append(empty)}
 };
 const load=async()=>{try{accounts=(await request('/api/v1/users')).users as EditorUser[];render()}catch(error){message((error as Error).message,true)}};
 search.oninput=render;
 createForm.onsubmit=async event=>{event.preventDefault();create.disabled=true;await run(()=>request('/api/v1/users','POST',{username:newName.value.trim(),password:newPassword.value,role:newRole.value}),`Cuenta de ${newName.value.trim()} creada`);if(!notice.classList.contains('admin-notice--error'))createForm.reset();create.disabled=false};
 await load();
}
