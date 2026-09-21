// src/components/HomePage.tsx
import React, { useEffect, useRef, useState } from 'react';

export default function HomePage() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const animCanvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [showText, setShowText] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  const frase = "El amor es paciente, es bondadoso. El amor no es envidioso ni presumido ni orgulloso. No se comporta con rudeza, no es egoísta, no se enoja fácilmente, no guarda rencor. 1 Corintios 13:4-5";

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. DIBUJO DEL FONDO Y CÉSPED
  useEffect(() => {
    if (!started) return; 

    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      const width = canvas.width;
      const height = canvas.height;

      const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.7);
      skyGradient.addColorStop(0, '#5bc0de'); 
      skyGradient.addColorStop(0.3, '#a3d2ca'); 
      skyGradient.addColorStop(0.6, '#e8a598'); 
      skyGradient.addColorStop(1, '#ff8c7a'); 
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#4a5d69'; 
      ctx.beginPath();
      ctx.moveTo(0, height * 0.65);
      ctx.bezierCurveTo(width * 0.25, height * 0.55, width * 0.4, height * 0.7, width * 0.6, height * 0.62);
      ctx.bezierCurveTo(width * 0.8, height * 0.55, width, height * 0.68, width, height * 0.68);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();

      ctx.fillStyle = '#3a4a54';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.72);
      ctx.bezierCurveTo(width * 0.3, height * 0.65, width * 0.7, height * 0.8, width, height * 0.68);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();

      const groundY = height * 0.78;
      const groundHeight = height * 0.22;
      ctx.fillStyle = '#17291a';
      ctx.fillRect(0, groundY, width, groundHeight);

      const grassColors = ['#2d5a27', '#3a7333', '#4c8c43', '#1e3b1a', '#32662c'];
      const numGrassBlades = Math.floor(width * 3.5); 

      for (let i = 0; i < numGrassBlades; i++) {
        const x = Math.random() * width;
        const yOffset = Math.pow(Math.random(), 1.5) * groundHeight; 
        const y = groundY + yOffset;
        const bladeHeight = 15 + Math.random() * 25 + (yOffset * 0.1);
        const bend = (Math.random() - 0.5) * 15;
        
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + bend/2, y - bladeHeight/2, x + bend, y - bladeHeight);
        ctx.strokeStyle = grassColors[Math.floor(Math.random() * grassColors.length)];
        ctx.lineWidth = 1 + Math.random() * 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (Math.random() > 0.55) { 
            ctx.fillStyle = '#a855f7'; 
            ctx.beginPath();
            ctx.arc(x + bend, y - bladeHeight, 2 + Math.random()*3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f3e8ff'; 
            ctx.beginPath();
            ctx.arc(x + bend, y - bladeHeight, 1, 0, Math.PI * 2);
            ctx.fill();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [started]); 

  // 2. LÓGICA DE ANIMACIÓN
  useEffect(() => {
    if (!started) return;

    const canvas = animCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const isMobileDevice = window.innerWidth < 768;

    let flowers: Flower[] = [];
    let petals: Petal[] = [];
    let animationFrameId: number;
    let treeFinished = false;

    class Flower {
      x: number; y: number; angle: number;
      size: number; maxSize: number; bloomed: boolean;
      delay: number; timer: number; color: string;

      constructor(x: number, y: number, angle: number, delay: number) {
        this.x = x; this.y = y; this.angle = angle;
        this.size = 0;
        this.maxSize = (isMobileDevice ? 10 : 12) + Math.random() * 4; 
        this.bloomed = false;
        this.delay = delay || 0;
        this.timer = 0;
        const purples = ['#6a0dad', '#800080', '#9370db', '#8a2be2', '#9932cc', '#ba55d3'];
        this.color = purples[Math.floor(Math.random() * purples.length)];
      }

      update() {
        this.timer++;
        if (this.timer > this.delay) {
          if (this.size < this.maxSize) {
            this.size += 0.20; 
          } else {
            this.bloomed = true;
          }
        }
      }

      draw() {
        if (this.size <= 0) return;
        ctx!.save();
        ctx!.translate(this.x, this.y);
        
        let targetAngle = -Math.PI / 2;
        let finalAngle = this.angle * 0.2 + targetAngle * 0.8; 
        ctx!.rotate(finalAngle + Math.PI / 2);

        const w = this.size * 0.8;
        const h = this.size * 1.5;

        ctx!.fillStyle = '#3a7333';
        ctx!.beginPath();
        ctx!.ellipse(-w*0.3, 0, w*0.4, h*0.4, -0.5, 0, Math.PI * 2);
        ctx!.ellipse(w*0.3, 0, w*0.4, h*0.4, 0.5, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = this.color;
        ctx!.beginPath();
        ctx!.moveTo(0, 0);
        ctx!.bezierCurveTo(-w*1.1, 0, -w*1.1, -h*0.7, -w*0.8, -h); 
        ctx!.lineTo(-w*0.3, -h*0.85);
        ctx!.lineTo(0, -h*1.25); 
        ctx!.lineTo(w*0.3, -h*0.85);
        ctx!.lineTo(w*0.8, -h);
        ctx!.bezierCurveTo(w*1.1, -h*0.7, w*1.1, 0, 0, 0); 
        ctx!.fill();
        
        ctx!.fillStyle = 'rgba(0,0,0,0.25)';
        ctx!.beginPath();
        ctx!.moveTo(0,0);
        ctx!.bezierCurveTo(-w*0.6, 0, -w*0.6, -h*0.5, 0, -h*0.9);
        ctx!.bezierCurveTo(w*0.6, -h*0.5, w*0.6, 0, 0, 0);
        ctx!.fill();

        ctx!.restore();
      }
    }

    class Petal {
      x: number; y: number; size: number;
      speedY: number; speedX: number;
      angle: number; angleSpeed: number; opacity: number;
      delay: number;

      constructor(x: number, y: number) {
        this.x = x; this.y = y;
        this.size = Math.random() * 4 + 3;
        this.speedY = Math.random() * 1.2 + 0.8; 
        this.speedX = (Math.random() - 0.5) * 1.5; 
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = (Math.random() - 0.5) * 0.1;
        this.opacity = 1;
        this.delay = Math.random() * 100; 
      }

      update() {
        if (this.delay > 0) { this.delay--; return; }
        this.y += this.speedY;
        this.x += Math.sin(this.y * 0.02) * 1.2 + this.speedX; 
        this.angle += this.angleSpeed;
        
        if (this.y > window.innerHeight - 30) this.opacity -= 0.015;
      }

      draw() {
        if (this.delay > 0 || this.opacity <= 0) return;
        ctx!.save();
        ctx!.globalAlpha = this.opacity;
        ctx!.translate(this.x, this.y);
        ctx!.rotate(this.angle);
        ctx!.fillStyle = '#d8b4fe'; 
        ctx!.beginPath();
        ctx!.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.restore();
      }
    }

    class Branch {
      startX: number; startY: number; angle: number; 
      targetLength: number; length: number; lineWidth: number;
      depth: number; side: number; endX: number; endY: number;
      finished: boolean; children: Branch[]; maxDepth: number;
      curveBend: number;

      constructor(x: number, y: number, angle: number, length: number, width: number, depth: number, side: number) {
        this.startX = x; this.startY = y; this.angle = angle;
        this.targetLength = length; this.length = 0; 
        this.lineWidth = width; this.depth = depth; this.side = side;
        this.endX = x; this.endY = y;
        this.children = []; this.finished = false;
        this.maxDepth = 7; 
        
        this.curveBend = 0;
        if (depth > 0 && side !== 0) {
           this.curveBend = (side * (isMobileDevice ? 0.08 : 0.05)); 
        }
      }

      update() {
        if (this.length < this.targetLength) {
          this.length += 3 + (this.maxDepth - this.depth) * (isMobileDevice ? 0.4 : 0.6);
          if (this.length > this.targetLength) this.length = this.targetLength;
          
          let currentAngle = this.angle + (this.curveBend * (this.length / this.targetLength));
          this.endX = this.startX + Math.cos(currentAngle) * this.length;
          this.endY = this.startY + Math.sin(currentAngle) * this.length;
        } else if (!this.finished) {
          this.finished = true;
          
          if (this.depth < this.maxDepth) {
            this.createChildren();
          }
          
          if ((this.depth === this.maxDepth && Math.random() > 0.3) || 
              (this.depth === this.maxDepth - 1 && Math.random() > 0.85)) {
            const delay = Math.random() * 120; 
            flowers.push(new Flower(this.endX, this.endY, this.angle, delay));
          }
        }
        for (let child of this.children) child.update();
      }

      createChildren() {
        let lengthMultiplier = isMobileDevice ? 0.72 : 0.85; 
        let newLength = this.targetLength * lengthMultiplier; 
        let newWidth = this.lineWidth * 0.75; 

        if (this.depth === 0) {
          let splitAngle = isMobileDevice ? 0.65 : 0.9;
          this.children.push(new Branch(this.endX, this.endY, this.angle - splitAngle, newLength * 1.2, newWidth, this.depth + 1, -1)); 
          this.children.push(new Branch(this.endX, this.endY, this.angle + splitAngle, newLength * 1.2, newWidth, this.depth + 1, 1));  
          this.children.push(new Branch(this.endX, this.endY, this.angle, newLength * 0.5, newWidth * 0.7, this.depth + 1, 0));  
        } else if (this.side !== 0) {
          let mainBranchAngle = this.angle + (0.15 * this.side); 
          if(this.depth > 3) mainBranchAngle = this.angle + (0.4 * -this.side); 
          
          this.children.push(new Branch(this.endX, this.endY, mainBranchAngle, newLength, newWidth, this.depth + 1, this.side));

          let innerBranchAngle = this.angle + ((isMobileDevice ? 0.8 : 0.7) * -this.side); 
          this.children.push(new Branch(this.endX, this.endY, innerBranchAngle, newLength * 0.7, newWidth * 0.8, this.depth + 1, this.side));

          if (this.depth < 5 && Math.random() > 0.4) {
            let volumeAngle = this.angle + (0.4 * this.side);
            this.children.push(new Branch(this.endX, this.endY, volumeAngle, newLength * 0.6, newWidth * 0.6, this.depth + 1, this.side));
          }
        } else {
          let spread = 0.3 + (Math.random() * 0.2);
          this.children.push(new Branch(this.endX, this.endY, this.angle - spread, newLength * 0.9, newWidth, this.depth + 1, -1));
          this.children.push(new Branch(this.endX, this.endY, this.angle + spread, newLength * 0.9, newWidth, this.depth + 1, 1));
        }
      }

      draw() {
        if (this.length > 0) {
          if (this.depth === 0) {
            ctx!.fillStyle = '#170c06'; 
            ctx!.beginPath();
            ctx!.moveTo(this.startX - this.lineWidth / 2, this.startY - this.length * 0.1);
            
            ctx!.bezierCurveTo(
              this.startX - this.lineWidth, this.startY + 2, 
              this.startX - this.lineWidth * 2.5, this.startY + 8, 
              this.startX - this.lineWidth * 3.5, this.startY + 15
            );
            
            ctx!.lineTo(this.startX + this.lineWidth * 3.5, this.startY + 15);
            
            ctx!.bezierCurveTo(
              this.startX + this.lineWidth * 2.5, this.startY + 8,
              this.startX + this.lineWidth, this.startY + 2,
              this.startX + this.lineWidth / 2, this.startY - this.length * 0.1
            );
            ctx!.fill();
          }

          ctx!.beginPath();
          ctx!.moveTo(this.startX, this.startY);
          
          let midX = this.startX + Math.cos(this.angle) * (this.length/2);
          let midY = this.startY + Math.sin(this.angle) * (this.length/2);
          ctx!.quadraticCurveTo(midX, midY, this.endX, this.endY);
          
          ctx!.strokeStyle = '#22130b'; 
          ctx!.lineWidth = this.lineWidth;
          ctx!.lineCap = 'round';
          ctx!.stroke();
        }
        for (let child of this.children) child.draw();
      }

      isFullyGrown(): boolean {
        if (!this.finished) return false;
        for (let child of this.children) {
          if (!child.isFullyGrown()) return false;
        }
        return true;
      }
    }

    const initialTrunkHeight = canvas.height * (isMobileDevice ? 0.12 : 0.20); 
    const initialWidth = isMobileDevice ? 15 : 28; 
    const startYPos = canvas.height * 0.78 + 5; 

    let mainTree = new Branch(canvas.width / 2, startYPos, -Math.PI / 2, initialTrunkHeight, initialWidth, 0, 0);

    const animate = () => {
      ctx!.clearRect(0, 0, canvas.width, canvas.height);

      mainTree.update();
      mainTree.draw();

      let allFlowersBloomed = true;
      let bloomedCount = 0;
      
      flowers.forEach(f => {
        f.update();
        f.draw();
        if (!f.bloomed) allFlowersBloomed = false;
        else bloomedCount++;
      });

      if (bloomedCount > flowers.length * 0.3 && Math.random() < 0.05) { 
         const randomFlower = flowers[Math.floor(Math.random() * flowers.length)];
         if (randomFlower.size > 0) {
             petals.push(new Petal(randomFlower.x, randomFlower.y));
         }
      }

      petals = petals.filter(p => p.opacity > 0);
      petals.forEach(p => {
        p.update();
        p.draw();
      });

      if (!treeFinished && mainTree.isFullyGrown() && allFlowersBloomed && flowers.length > 0) {
        treeFinished = true;
        
        setTimeout(() => {
          setShowText(true);
          let currentText = "";
          let i = 0;
          const typeInterval = setInterval(() => {
            if (i < frase.length) {
              currentText += frase.charAt(i);
              setTypedText(currentText);
              i++;
            } else {
              clearInterval(typeInterval);
            }
          }, 35); 
        }, 800);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationFrameId);
  }, [started]);

  return (
    <div 
      onClick={() => { if (!started) setStarted(true); }}
      style={{ 
        position: 'relative', 
        width: '100vw', 
        height: '100vh', 
        overflow: 'hidden', 
        fontFamily: '"Georgia", serif', 
        backgroundColor: started ? '#050505' : '#14101f', 
        cursor: started ? 'default' : 'pointer'
      }}
    >
      {/* Importar la fuente en el head para que esté disponible de inmediato */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap');
          
          @keyframes pulse-glow {
            0%, 100% { transform: scale(1); text-shadow: 0 0 30px rgba(168, 85, 247, 0.6), 0 0 10px rgba(255, 255, 255, 0.4); }
            50% { transform: scale(1.05); text-shadow: 0 0 50px rgba(168, 85, 247, 0.9), 0 0 20px rgba(255, 255, 255, 0.6); }
          }
          
          .btn-pulsar-custom {
            padding: 15px 50px;
            font-size: 1.8rem;
            color: white;
            background: rgba(255, 255, 255, 0.05);
            border: 2px solid rgba(255, 255, 255, 0.4);
            border-radius: 50px;
            cursor: pointer;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            backdrop-filter: blur(10px);
            font-family: 'Cormorant Garamond', "Georgia", serif;
            text-transform: uppercase;
            letter-spacing: 4px;
            box-shadow: 0 0 15px rgba(0,0,0,0.5);
          }
          
          .btn-pulsar-custom:hover {
            background: rgba(255, 255, 255, 0.2);
            border-color: #fff;
            box-shadow: 0 0 30px rgba(255, 255, 255, 0.6), inset 0 0 10px rgba(255,255,255,0.2);
            transform: scale(1.08) translateY(-2px);
          }
        `}
      </style>

      {started && (
        <>
          <canvas ref={bgCanvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 0 }} />
          <canvas ref={animCanvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 1, pointerEvents: 'none' }} />
        </>
      )}
      
      {!started && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at center, #2a1a3e 0%, #110b1a 100%)' }}>
          
          <h1 style={{ 
            fontFamily: '"Great Vibes", cursive', 
            fontSize: isMobile ? '5rem' : '7rem', 
            color: '#ffffff', 
            marginBottom: '3rem', 
            fontWeight: 'normal',
            animation: 'pulse-glow 3s ease-in-out infinite', 
            textAlign: 'center',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '15px'
          }}>
            Betsabé <span style={{ fontSize: '0.8em', color: '#ef4444', animation: 'none' }}>❤️</span>
          </h1>

          <button className="btn-pulsar-custom" style={{ fontSize: isMobile ? '1.4rem' : '1.8rem', padding: isMobile ? '12px 40px' : '15px 50px' }}>
            Pulsar
          </button>
        </div>
      )}

      {showText && (
        <div style={{
          position: 'absolute',
          top: isMobile ? '8%' : 'auto', 
          bottom: isMobile ? 'auto' : '8%', 
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 36, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: isMobile ? '12px' : '20px',
          padding: isMobile ? '15px 20px' : '30px 50px',
          width: isMobile ? '92%' : '90%',
          maxWidth: '900px',
          textAlign: 'center',
          color: '#fdf4ff',
          fontSize: isMobile ? '0.95rem' : '1.4rem',
          lineHeight: '1.5',
          fontStyle: 'italic',
          textShadow: '1px 1px 3px rgba(0,0,0,0.9)',
          boxShadow: '0 15px 40px rgba(0, 0, 0, 0.6)',
          zIndex: 10
        }}>
          "{typedText}"
        </div>
      )}
    </div>
  );
}