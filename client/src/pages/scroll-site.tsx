import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
  }
}

export default function ScrollSite() {
  useEffect(() => {
    // Load GSAP and ScrollTrigger
    const loadGSAP = async () => {
      if (!window.gsap) {
        const gsapScript = document.createElement('script');
        gsapScript.src = 'https://unpkg.com/gsap@3/dist/gsap.min.js';
        document.head.appendChild(gsapScript);
        
        const scrollTriggerScript = document.createElement('script');
        scrollTriggerScript.src = 'https://unpkg.com/gsap@3/dist/ScrollTrigger.min.js';
        document.head.appendChild(scrollTriggerScript);
        
        await new Promise(resolve => {
          scrollTriggerScript.onload = resolve;
        });
        
        window.gsap.registerPlugin(window.ScrollTrigger);
      }
      
      // Initialize animations
      initAnimations();
    };
    
    const initAnimations = () => {
      if (!window.gsap) return;
      
      const { gsap, ScrollTrigger } = window;
      
      gsap.registerPlugin(ScrollTrigger);

      gsap.utils.toArray(".reveal").forEach((el: any) => {
        gsap.fromTo(el,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              end: "bottom 60%",
              toggleActions: "play none none reverse",
            }
          });
      });
    };
    
    loadGSAP();
  }, []);

  return (
    <div className="scroll-site" style={{ color: "#2e2e2e" }}>
      
      {/* Panel 1 - Welcome */}
      <section className="panel panel-1">
        <h1>Welcome to Wellseen</h1>
        <p>A wellness experience that feels like art.</p>
      </section>

      {/* Panel 2 - You're Seen */}
      <section className="panel panel-2">
        <div className="reveal w-3/5 max-w-lg mb-8">
          <div 
            className="w-full h-96 rounded-3xl shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #ffa07a 0%, #ff7f50 50%, #ff6347 100%)",
              backgroundImage: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)",
            }}
          />
        </div>
        <h2>You're Seen</h2>
        <p>Emotional design that speaks to the soul.</p>
      </section>

      {/* Panel 3 - Your Mood Matters */}
      <section className="panel panel-3">
        <div className="reveal w-3/5 max-w-lg mb-8">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <h4 className="text-xl font-light mb-6 text-center">How are you feeling?</h4>
            <div className="flex justify-center space-x-4">
              <span className="text-4xl hover:scale-125 transition-all duration-300 cursor-pointer">😀</span>
              <span className="text-4xl hover:scale-125 transition-all duration-300 cursor-pointer">😐</span>
              <span className="text-4xl hover:scale-125 transition-all duration-300 cursor-pointer">😢</span>
              <span className="text-4xl hover:scale-125 transition-all duration-300 cursor-pointer">😠</span>
              <span className="text-4xl hover:scale-125 transition-all duration-300 cursor-pointer">😴</span>
            </div>
          </div>
        </div>
        <h2>Your Mood Matters</h2>
        <p>Daily check-ins that grow with you.</p>
      </section>

      {/* Panel 4 - Let's Begin */}
      <section className="panel panel-4">
        <div className="reveal w-3/5 max-w-lg mb-8">
          <div 
            className="w-full h-96 rounded-3xl shadow-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(45deg, #ff6b6b 0%, #ffa07a 50%, #98d8c8 100%)",
              backgroundImage: "radial-gradient(circle at 70% 80%, rgba(255,255,255,0.4) 0%, transparent 50%)",
            }}
          >
            <div className="text-center text-white">
              <div className="text-8xl mb-4">✨</div>
              <p className="text-2xl font-light">Your Journey Awaits</p>
            </div>
          </div>
        </div>
        <h2>Let's Begin</h2>
        <button 
          className="cta"
          onClick={() => window.location.href = '/daily'}
        >
          Start Your Journey
        </button>
      </section>
    </div>
  );
}