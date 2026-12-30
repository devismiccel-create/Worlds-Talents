import {
  auth, db, firebaseConfigured, GoogleAuthProvider, signInWithPopup, signInAnonymously
} from "./firebase.js";
import {
  doc, getDoc, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

let loginMethod='Guest', selectedFlag='🇮🇩', nickAvailable=false, toastTimer, currentUser=null;
const $=id=>document.getElementById(id);
function show(id){['loginScreen','loadingScreen','profileScreen','lobbyScreen'].forEach(x=>$(x)?.classList.toggle('hidden',x!==id));window.scrollTo(0,0)}
function checkTerms(){const el=$('termsCopy');if(el.scrollTop+el.clientHeight>=el.scrollHeight-5){$('agree').disabled=false;$('agree').parentElement.style.opacity='1';document.querySelector('.scroll-note')?.classList.add('hidden')}}
function updateContinue(){$('continueBtn').disabled=!$('agree').checked}
function showTerms(){$('termsModal').classList.remove('hidden');$('termsCopy').scrollTop=0;$('agree').checked=false;$('agree').disabled=true;updateContinue()}
function cancelTerms(){$('termsModal').classList.add('hidden');toast('Persetujuan diperlukan untuk melanjutkan.')}
function acceptTerms(){if(!$('agree').checked)return;$('termsModal').classList.add('hidden');show('loadingScreen');$('loadingTitle').textContent='Menyiapkan identitas pemain';setTimeout(()=>show('profileScreen'),700)}
async function chooseLogin(method){
 loginMethod=method;
 if(!firebaseConfigured||!auth){toast('Isi konfigurasi Firebase di js/firebase.js terlebih dahulu.');return}
 try{let result;if(method==='Google'){result=await signInWithPopup(auth,new GoogleAuthProvider())}else{result=await signInAnonymously(auth)}currentUser=result.user;showTerms()}
 catch(error){console.error(error);let msg='Login gagal. Coba lagi.';if(error.code==='auth/popup-closed-by-user')msg='Jendela login ditutup sebelum selesai.';if(error.code==='auth/unauthorized-domain')msg='Domain belum diizinkan di Firebase Authentication.';if(error.code==='auth/operation-not-allowed')msg='Metode login belum diaktifkan di Firebase.';toast(msg)}
}
const day=$('birthDay');for(let i=1;i<=31;i++){const o=document.createElement('option');o.value=i;o.textContent=i;day.appendChild(o)}
const flags=['🇮🇩','🇲🇾','🇸🇬','🇵🇭','🇹🇭','🇻🇳','🇯🇵','🇰🇷','🇨🇳','🇺🇸','🇬🇧','🇦🇺','🇧🇷','🇫🇷','🇩🇪','🇮🇳','🇸🇦','🇹🇷'];
flags.forEach(f=>{const b=document.createElement('button');b.className='flag'+(f===selectedFlag?' active':'');b.type='button';b.textContent=f;b.onclick=()=>{selectedFlag=f;document.querySelectorAll('.flag').forEach(x=>x.classList.toggle('active',x.textContent===f))};$('flagGrid').appendChild(b)});
async function checkNickname(){
 const n=$('nickname').value.trim(),s=$('nickStatus');nickAvailable=false;
 if(n.length<3){s.textContent='Minimal 3 karakter.';s.className='status bad'}
 else if(!/^[a-zA-Z0-9_]+$/.test(n)){s.textContent='Gunakan huruf, angka, atau underscore.';s.className='status bad'}
 else if(!db){s.textContent='Firebase belum dikonfigurasi.';s.className='status bad'}
 else {try{const snap=await getDoc(doc(db,'nicknames',n.toLowerCase()));nickAvailable=!snap.exists()||snap.data().uid===currentUser?.uid;s.textContent=nickAvailable?'✓ Nama tersedia':'✕ Nama sudah digunakan';s.className='status '+(nickAvailable?'ok':'bad')}catch(e){console.error(e);s.textContent='Tidak bisa memeriksa nickname. Cek koneksi/rules.';s.className='status bad'}}
 validateProfile();
}
function validateProfile(){const year=Number($('birthYear').value);$('profileBtn').disabled=!(nickAvailable&&day.value&&$('birthMonth').value&&year>=1900&&year<=2026)}
async function saveProfile(){
 if($('profileBtn').disabled||!currentUser||!db)return;
 const name=$('nickname').value.trim(),uid=currentUser.uid,nickKey=name.toLowerCase();
 try{
  await runTransaction(db,async tx=>{
   const nickRef=doc(db,'nicknames',nickKey),playerRef=doc(db,'players',uid);
   const [nickSnap,playerSnap]=await Promise.all([tx.get(nickRef),tx.get(playerRef)]);
   if(nickSnap.exists()&&nickSnap.data().uid!==uid)throw new Error('NICK_TAKEN');
   const oldNick=playerSnap.exists()?playerSnap.data().nicknameKey:null;
   if(oldNick&&oldNick!==nickKey)tx.delete(doc(db,'nicknames',oldNick));
   tx.set(nickRef,{uid,createdAt:serverTimestamp()});
   tx.set(playerRef,{uid,nickname:name,nicknameKey:nickKey,country:selectedFlag,coins:playerSnap.exists()?(playerSnap.data().coins??0):0,rank:playerSnap.exists()?(playerSnap.data().rank??'Bronze'):'Bronze',wins:playerSnap.exists()?(playerSnap.data().wins??0):0,losses:playerSnap.exists()?(playerSnap.data().losses??0):0,updatedAt:serverTimestamp(),...(playerSnap.exists()?{}:{createdAt:serverTimestamp()})},{merge:true});
  });
  $('profileName').textContent=name;$('profileFlag').textContent=selectedFlag;show('loadingScreen');$('loadingTitle').textContent='Membangun lobby';setTimeout(()=>show('lobbyScreen'),800);
 }catch(e){console.error(e);toast(e.message==='NICK_TAKEN'?'Nickname sudah dipakai pemain lain.':'Gagal menyimpan profil. Periksa Firestore Rules dan koneksi.');await checkNickname()}
}
['birthDay','birthMonth','birthYear'].forEach(id=>$(id).addEventListener('change',validateProfile));
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add('hidden'),3200)}
window.chooseLogin=chooseLogin;window.checkTerms=checkTerms;window.updateContinue=updateContinue;window.cancelTerms=cancelTerms;window.acceptTerms=acceptTerms;window.checkNickname=checkNickname;window.saveProfile=saveProfile;window.toast=toast;
