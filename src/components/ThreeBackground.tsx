import { useEffect, useRef } from 'react';

export function ThreeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 3D Shape classes
    abstract class Shape3D {
      x: number;
      y: number;
      z: number;
      rotationX: number;
      rotationY: number;
      rotationZ: number;
      speedY: number;
      speedRotX: number;
      speedRotY: number;
      speedRotZ: number;
      size: number;
      color: string;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = -100;
        this.z = Math.random() * 1000;
        this.rotationX = Math.random() * Math.PI * 2;
        this.rotationY = Math.random() * Math.PI * 2;
        this.rotationZ = Math.random() * Math.PI * 2;
        this.speedY = Math.random() * 1 + 0.5;
        this.speedRotX = (Math.random() - 0.5) * 0.02;
        this.speedRotY = (Math.random() - 0.5) * 0.02;
        this.speedRotZ = (Math.random() - 0.5) * 0.02;
        this.size = Math.random() * 40 + 20;
        
        const colors = [
          'rgba(139, 92, 246, 0.8)',   // purple
          'rgba(59, 130, 246, 0.8)',   // blue
          'rgba(168, 85, 247, 0.8)',   // violet
          'rgba(96, 165, 250, 0.8)',   // light blue
          'rgba(147, 51, 234, 0.8)',   // deep purple
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.y += this.speedY;
        this.rotationX += this.speedRotX;
        this.rotationY += this.speedRotY;
        this.rotationZ += this.speedRotZ;

        if (this.y > canvas.height + 100) {
          this.y = -100;
          this.x = Math.random() * canvas.width;
          this.z = Math.random() * 1000;
        }
      }

      abstract draw(ctx: CanvasRenderingContext2D): void;

      protected project(x: number, y: number, z: number): { x: number; y: number; scale: number } {
        const scale = 800 / (800 + z + this.z);
        return {
          x: x * scale + this.x,
          y: y * scale + this.y,
          scale: scale,
        };
      }

      protected rotateX(x: number, y: number, z: number): { x: number; y: number; z: number } {
        const cos = Math.cos(this.rotationX);
        const sin = Math.sin(this.rotationX);
        return {
          x: x,
          y: y * cos - z * sin,
          z: y * sin + z * cos,
        };
      }

      protected rotateY(x: number, y: number, z: number): { x: number; y: number; z: number } {
        const cos = Math.cos(this.rotationY);
        const sin = Math.sin(this.rotationY);
        return {
          x: x * cos + z * sin,
          y: y,
          z: -x * sin + z * cos,
        };
      }

      protected rotateZ(x: number, y: number, z: number): { x: number; y: number; z: number } {
        const cos = Math.cos(this.rotationZ);
        const sin = Math.sin(this.rotationZ);
        return {
          x: x * cos - y * sin,
          y: x * sin + y * cos,
          z: z,
        };
      }

      protected rotate(x: number, y: number, z: number): { x: number; y: number; z: number } {
        let point = this.rotateX(x, y, z);
        point = this.rotateY(point.x, point.y, point.z);
        point = this.rotateZ(point.x, point.y, point.z);
        return point;
      }
    }

    class Cube extends Shape3D {
      draw(ctx: CanvasRenderingContext2D) {
        const s = this.size / 2;
        const vertices = [
          [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], // front
          [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s],     // back
        ];

        const rotatedVertices = vertices.map(v => this.rotate(v[0], v[1], v[2]));
        const projectedVertices = rotatedVertices.map(v => this.project(v.x, v.y, v.z));

        const faces = [
          [0, 1, 2, 3], // front
          [1, 5, 6, 2], // right
          [5, 4, 7, 6], // back
          [4, 0, 3, 7], // left
          [3, 2, 6, 7], // top
          [4, 5, 1, 0], // bottom
        ];

        // Sort faces by average z-depth
        const sortedFaces = faces.map((face, i) => {
          const avgZ = face.reduce((sum, idx) => sum + rotatedVertices[idx].z, 0) / face.length;
          return { face, avgZ };
        }).sort((a, b) => b.avgZ - a.avgZ);

        sortedFaces.forEach(({ face }) => {
          ctx.beginPath();
          ctx.moveTo(projectedVertices[face[0]].x, projectedVertices[face[0]].y);
          for (let i = 1; i < face.length; i++) {
            ctx.lineTo(projectedVertices[face[i]].x, projectedVertices[face[i]].y);
          }
          ctx.closePath();
          ctx.fillStyle = this.color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }
    }

    class Pyramid extends Shape3D {
      draw(ctx: CanvasRenderingContext2D) {
        const s = this.size / 2;
        const vertices = [
          [0, -s, 0],    // top
          [-s, s, -s],   // base 1
          [s, s, -s],    // base 2
          [s, s, s],     // base 3
          [-s, s, s],    // base 4
        ];

        const rotatedVertices = vertices.map(v => this.rotate(v[0], v[1], v[2]));
        const projectedVertices = rotatedVertices.map(v => this.project(v.x, v.y, v.z));

        const faces = [
          [0, 1, 2], // front
          [0, 2, 3], // right
          [0, 3, 4], // back
          [0, 4, 1], // left
          [1, 4, 3, 2], // base
        ];

        const sortedFaces = faces.map((face, i) => {
          const avgZ = face.reduce((sum, idx) => sum + rotatedVertices[idx].z, 0) / face.length;
          return { face, avgZ };
        }).sort((a, b) => b.avgZ - a.avgZ);

        sortedFaces.forEach(({ face }) => {
          ctx.beginPath();
          ctx.moveTo(projectedVertices[face[0]].x, projectedVertices[face[0]].y);
          for (let i = 1; i < face.length; i++) {
            ctx.lineTo(projectedVertices[face[i]].x, projectedVertices[face[i]].y);
          }
          ctx.closePath();
          ctx.fillStyle = this.color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }
    }

    class Octahedron extends Shape3D {
      draw(ctx: CanvasRenderingContext2D) {
        const s = this.size / 2;
        const vertices = [
          [0, -s, 0],    // top
          [0, s, 0],     // bottom
          [-s, 0, 0],    // left
          [s, 0, 0],     // right
          [0, 0, -s],    // front
          [0, 0, s],     // back
        ];

        const rotatedVertices = vertices.map(v => this.rotate(v[0], v[1], v[2]));
        const projectedVertices = rotatedVertices.map(v => this.project(v.x, v.y, v.z));

        const faces = [
          [0, 4, 3], [0, 3, 5], [0, 5, 2], [0, 2, 4],
          [1, 3, 4], [1, 5, 3], [1, 2, 5], [1, 4, 2],
        ];

        const sortedFaces = faces.map((face, i) => {
          const avgZ = face.reduce((sum, idx) => sum + rotatedVertices[idx].z, 0) / face.length;
          return { face, avgZ };
        }).sort((a, b) => b.avgZ - a.avgZ);

        sortedFaces.forEach(({ face }) => {
          ctx.beginPath();
          ctx.moveTo(projectedVertices[face[0]].x, projectedVertices[face[0]].y);
          for (let i = 1; i < face.length; i++) {
            ctx.lineTo(projectedVertices[face[i]].x, projectedVertices[face[i]].y);
          }
          ctx.closePath();
          ctx.fillStyle = this.color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }
    }

    class Sphere extends Shape3D {
      draw(ctx: CanvasRenderingContext2D) {
        const projected = this.project(0, 0, 0);
        const radius = this.size * projected.scale;

        // Create gradient for 3D effect
        const gradient = ctx.createRadialGradient(
          projected.x - radius * 0.3,
          projected.y - radius * 0.3,
          0,
          projected.x,
          projected.y,
          radius
        );
        gradient.addColorStop(0, this.color.replace('0.8', '1'));
        gradient.addColorStop(1, this.color.replace('0.8', '0.4'));

        ctx.beginPath();
        ctx.arc(projected.x, projected.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Create shapes
    const shapes: Shape3D[] = [];
    for (let i = 0; i < 30; i++) {
      const shapeType = Math.floor(Math.random() * 4);
      switch (shapeType) {
        case 0:
          shapes.push(new Cube());
          break;
        case 1:
          shapes.push(new Pyramid());
          break;
        case 2:
          shapes.push(new Octahedron());
          break;
        case 3:
          shapes.push(new Sphere());
          break;
      }
      // Distribute initial positions
      shapes[shapes.length - 1].y = Math.random() * canvas.height;
    }

    // Animation loop
    let animationId: number;
    const animate = () => {
      ctx.fillStyle = 'rgba(3, 7, 18, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sort shapes by z-index for proper depth rendering
      shapes.sort((a, b) => (b.z + b.y) - (a.z + a.y));

      shapes.forEach(shape => {
        shape.update();
        shape.draw(ctx);
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950"
    />
  );
}
