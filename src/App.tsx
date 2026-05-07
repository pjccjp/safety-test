/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  AlertCircle, 
  Phone, 
  UserPlus, 
  Trash2, 
  CheckCircle2, 
  X, 
  Clock,
  Navigation,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

interface CheckInRecord {
  id: string;
  timestamp: string;
}

export default function App() {
  // --- State ---
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [checkIn, setCheckIn] = useState<CheckInRecord | null>(null);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  
  // UI States
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '' });

  // --- Load Data ---
  useEffect(() => {
    const savedContacts = localStorage.getItem('ansim-contacts');
    const savedCheckIn = localStorage.getItem('ansim-checkin');
    
    if (savedContacts) setContacts(JSON.parse(savedContacts));
    if (savedCheckIn) setCheckIn(JSON.parse(savedCheckIn));
  }, []);

  // --- Save Data ---
  useEffect(() => {
    localStorage.setItem('ansim-contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    if (checkIn) localStorage.setItem('ansim-checkin', JSON.stringify(checkIn));
  }, [checkIn]);

  // --- SOS Logic ---
  useEffect(() => {
    let timer: number;
    if (sosCountdown !== null && sosCountdown > 0) {
      timer = window.setTimeout(() => {
        setSosCountdown(sosCountdown - 1);
      }, 1000);
    } else if (sosCountdown === 0) {
      // SOS Triggered (In a real app, this would send SMS/Call)
      alert("긴급 구조 요청이 가족들에게 발송되었습니다!");
      setSosCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [sosCountdown]);

  const triggerSos = () => setSosCountdown(10);
  const cancelSos = () => setSosCountdown(null);

  // --- Contact Logic ---
  const addContact = () => {
    if (contacts.length >= 3) {
      alert("연락처는 최대 3명까지 등록 가능합니다.");
      return;
    }
    if (!newContact.name || !newContact.phone) {
      alert("이름과 전화번호를 입력해주세요.");
      return;
    }
    const contact: Contact = {
      id: Date.now().toString(),
      ...newContact
    };
    setContacts([...contacts, contact]);
    setNewContact({ name: '', relation: '', phone: '' });
    setIsAddingContact(false);
  };

  const deleteContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  // --- Check-in Logic ---
  const handleCheckIn = () => {
    const now = new Date();
    const formatted = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${now.getHours()}시 ${now.getMinutes()}분`;
    setCheckIn({ id: Date.now().toString(), timestamp: formatted });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pb-12 font-sans">
      {/* Header */}
      <header className="w-full bg-main text-white py-6 px-4 shadow-lg text-center mb-8">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Navigation className="w-8 h-8 text-accent" />
          안심케어 – 낙상 알림
        </h1>
        <p className="text-sm mt-1 opacity-80 text-accent font-medium">사용자용 프로토타입</p>
      </header>

      <main className="w-full max-w-md px-4 space-y-8">
        
        {/* 1. 긴급 SOS 섹션 */}
        <section id="sos-section" className="bg-white p-6 rounded-3xl shadow-md border-b-4 border-red-100">
          <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
            <AlertCircle className="text-red-500" /> 위급 상황 시 도움 요청
          </h2>
          
          <AnimatePresence mode="wait">
            {sosCountdown === null ? (
              <motion.button
                key="sos-btn"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={triggerSos}
                className="w-full h-[120px] bg-red-600 hover:bg-red-700 text-white rounded-2xl flex flex-col items-center justify-center gap-2 shadow-xl active:scale-95 transition-transform"
              >
                <span className="text-3xl font-black">긴급 SOS</span>
                <span className="text-lg opacity-90">여기를 길게 누르세요</span>
              </motion.button>
            ) : (
              <motion.div
                key="sos-countdown"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-full h-[120px] bg-orange-500 text-white rounded-2xl flex flex-col items-center justify-center gap-2 shadow-xl"
              >
                <span className="text-4xl font-black">{sosCountdown}초 후 연락이 갑니다!</span>
                <button 
                  onClick={cancelSos}
                  className="bg-white text-orange-600 px-6 py-2 rounded-full font-bold text-xl active:bg-gray-100"
                >
                  취소하기
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* 2. 오늘 괜찮아요 (체크인) 섹션 */}
        <section id="checkin-section" className="bg-white p-6 rounded-3xl shadow-md border-b-4 border-point/20">
          <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
            <CheckCircle2 className="text-point" /> 오늘 나의 안전 확인
          </h2>
          <button
            onClick={handleCheckIn}
            className="w-full h-[70px] bg-point hover:bg-sky-600 text-white rounded-2xl flex items-center justify-center gap-3 font-bold text-2xl shadow-md active:bg-sky-700 transition-colors"
          >
            오늘 괜찮아요
          </button>
          
          {checkIn && (
            <div className="mt-4 p-4 bg-sky-50 rounded-xl border border-sky-100 flex items-center gap-3 text-sky-800">
              <Clock className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold opacity-70">마지막 확인 시각</p>
                <p className="text-lg font-bold">{checkIn.timestamp}</p>
              </div>
            </div>
          )}
        </section>

        {/* 3. 가족 연락처 섹션 */}
        <section id="contacts-section" className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Phone className="text-main" /> 비상 연락망 ({contacts.length}/3)
            </h2>
            {contacts.length < 3 && (
              <button 
                onClick={() => setIsAddingContact(true)}
                className="text-main font-bold flex items-center gap-1 hover:underline text-lg"
              >
                <UserPlus className="w-5 h-5" /> 등록
              </button>
            )}
          </div>

          <div className="space-y-3">
            {contacts.length === 0 ? (
              <div className="bg-white/50 border-2 border-dashed border-gray-300 p-8 rounded-3xl text-center text-gray-500">
                비상 연락처를 등록해주세요.
              </div>
            ) : (
              contacts.map((contact) => (
                <div key={contact.id} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
                  <div className="flex gap-4 items-center">
                    <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-main font-black text-2xl">
                      {contact.name[0]}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 leading-tight">
                        {contact.name} <span className="text-lg text-gray-400 font-normal ml-1">{contact.relation}</span>
                      </h3>
                      <p className="text-xl text-gray-600 tracking-wider">{contact.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a 
                      href={`tel:${contact.phone}`}
                      className="w-12 h-12 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                    >
                      <Phone className="w-6 h-6" fill="currentColor" />
                    </a>
                    <button 
                      onClick={() => deleteContact(contact.id)}
                      className="w-12 h-12 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 안내 문구 */}
        <p className="text-center text-gray-400 text-lg px-4 mt-8 leading-snug">
          이 앱은 혼자 계시는 아버님, 어머님을 위해<br/>글자를 크고 진하게 만들었습니다.
        </p>
      </main>

      {/* 연락처 추가 모달 */}
      <AnimatePresence>
        {isAddingContact && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden"
            >
              <div className="bg-main p-6 text-white flex justify-between items-center">
                <h3 className="text-2xl font-bold">연락처 등록</h3>
                <button onClick={() => setIsAddingContact(false)}><X className="w-8 h-8" /></button>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-2">성함</label>
                  <input 
                    type="text" 
                    value={newContact.name}
                    onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                    placeholder="예: 김철수"
                    className="w-full text-2xl p-4 border-2 border-gray-200 rounded-2xl focus:border-main outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-2">관계</label>
                  <input 
                    type="text" 
                    value={newContact.relation}
                    onChange={(e) => setNewContact({...newContact, relation: e.target.value})}
                    placeholder="예: 큰아들, 이웃"
                    className="w-full text-2xl p-4 border-2 border-gray-200 rounded-2xl focus:border-main outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xl font-bold text-gray-700 mb-2">전화번호</label>
                  <input 
                    type="tel" 
                    value={newContact.phone}
                    onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                    placeholder="010-1234-5678"
                    className="w-full text-2xl p-4 border-2 border-gray-200 rounded-2xl focus:border-main outline-none transition-colors"
                  />
                </div>
                <button 
                  onClick={addContact}
                  className="w-full h-[70px] bg-accent hover:bg-yellow-500 text-gray-900 text-2xl font-black rounded-2xl shadow-lg mt-4 active:bg-yellow-600 transition-colors"
                >
                  저장하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
