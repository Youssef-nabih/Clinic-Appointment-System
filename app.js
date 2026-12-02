// ===== Data layer (localStorage) =====
const DB={get(k){return JSON.parse(localStorage.getItem(k)||'null')},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
function seed(){if(DB.get('seeded'))return;
DB.set('specialties',['Cardiology','Dermatology','Pediatrics','Orthopedics','Dentistry']);
DB.set('doctors',[
{id:1,name:'Dr. Ahmed Hassan',email:'doctor@clinic.com',password:'123456',specialty:'Cardiology',exp:12,fee:400,bio:'Consultant cardiologist, heart failure and hypertension.',active:true,hours:[{day:'Sun',start:'10:00',end:'14:00'},{day:'Tue',start:'10:00',end:'14:00'},{day:'Thu',start:'16:00',end:'20:00'}],slot:30},
{id:2,name:'Dr. Mona Ali',email:'mona@clinic.com',password:'123456',specialty:'Dermatology',exp:8,fee:300,bio:'Skin, hair and cosmetic dermatology.',active:true,hours:[{day:'Mon',start:'12:00',end:'17:00'},{day:'Wed',start:'12:00',end:'17:00'}],slot:30},
{id:3,name:'Dr. Omar Khaled',email:'omar@clinic.com',password:'123456',specialty:'Pediatrics',exp:10,fee:350,bio:'Children health and vaccinations.',active:true,hours:[{day:'Sat',start:'09:00',end:'13:00'},{day:'Mon',start:'09:00',end:'13:00'},{day:'Wed',start:'09:00',end:'13:00'}],slot:30},
{id:4,name:'Dr. Sara Youssef',email:'sara@clinic.com',password:'123456',specialty:'Orthopedics',exp:15,fee:450,bio:'Bones, joints and sports injuries.',active:true,hours:[{day:'Sun',start:'17:00',end:'21:00'},{day:'Tue',start:'17:00',end:'21:00'}],slot:30},
{id:5,name:'Dr. Karim Adel',email:'karim@clinic.com',password:'123456',specialty:'Dentistry',exp:6,fee:250,bio:'General and cosmetic dentistry.',active:true,hours:[{day:'Sat',start:'14:00',end:'20:00'},{day:'Thu',start:'14:00',end:'20:00'}],slot:30}]);
DB.set('patients',[{id:1,name:'Youssef Mahmoud',email:'patient@clinic.com',password:'123456',phone:'01000000000',dob:'2000-01-01',gender:'Male',active:true}]);
DB.set('admins',[{id:1,name:'Admin',email:'admin@clinic.com',password:'123456'}]);
DB.set('appointments',[]);DB.set('seeded',true);}
function upgrade(){if(DB.get('v2'))return;const ds=DB.get('doctors');ds.forEach(d=>{const st=d.hours[0]?d.hours[0].start:'10:00',en=d.hours[0]?d.hours[0].end:'14:00';['Sat','Sun','Mon','Tue','Wed','Thu'].forEach(day=>{if(!d.hours.some(h=>h.day===day))d.hours.push({day,start:st,end:en})})});DB.set('doctors',ds);DB.set('v2',true)}
seed();upgrade();
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const user=()=>DB.get('session');
function logout(){localStorage.removeItem('session');location='index.html'}
function guard(role){const u=user();if(!u||u.role!==role){location='index.html';return null}return u}
function nextId(a){return a.length?Math.max(...a.map(x=>x.id))+1:1}
function msg(id,t,ok){const e=document.getElementById(id);e.className='msg '+(ok?'ok':'err');e.textContent=t}
function fmt(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){return fmt(new Date())}
// next N dates on which the doctor works and still has free slots
function availableDates(docId,n=14,ignoreId){const out=[];const d=new Date();for(let i=0;i<30&&out.length<n;i++){const ds=fmt(d);if(freeSlots(docId,ds,ignoreId).length)out.push(ds);d.setDate(d.getDate()+1)}return out}
// ===== Business logic =====
function generateSlots(doc,date){const d=DAYS[new Date(date+'T00:00').getDay()];const h=doc.hours.find(x=>x.day===d);if(!h)return[];
 const out=[];let [hh,mm]=h.start.split(':').map(Number);const [eh,em]=h.end.split(':').map(Number);
 while(hh*60+mm+doc.slot<=eh*60+em){out.push(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'));mm+=doc.slot;hh+=Math.floor(mm/60);mm%=60}return out}
function freeSlots(docId,date,ignoreId){const doc=DB.get('doctors').find(d=>d.id==docId);const booked=DB.get('appointments').filter(a=>a.doctorId==docId&&a.date===date&&a.status==='Booked'&&a.id!==ignoreId).map(a=>a.time);
 const now=new Date();return generateSlots(doc,date).filter(t=>!booked.includes(t)&&new Date(date+'T'+t)>now)}
function canChange(a){return new Date(a.date+'T'+a.time)-new Date()>2*3600e3} // BR05
// ===== Common layout =====
function layout(active){const u=user();let links='';
 if(!u)links='<a href="index.html">Login</a><a href="doctors.html">Doctors</a>';
 else if(u.role==='patient')links='<a href="doctors.html">Doctors</a><a href="appointments.html">My Appointments</a><a href="profile.html">Profile</a>';
 else if(u.role==='doctor')links='<a href="doctor.html">Dashboard</a><a href="profile.html">Profile</a>';else links='<a href="admin.html">Admin Dashboard</a><a href="profile.html">Profile</a>';
 if(u)links+=`<a href="#" onclick="logout()">Logout (${u.name})</a>`;
 document.body.insertAdjacentHTML('afterbegin',`<header><h1>🏥 Clinic Appointment System</h1><nav>${links}</nav></header>`);
 document.body.insertAdjacentHTML('beforeend','<footer>© 2026 Clinic Appointment Booking System</footer>')}
