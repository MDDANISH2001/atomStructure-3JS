import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from "three/addons/controls/orbitControls.js";

interface AtomProps {
    atom: {
        electron: number;
        proton: number;
        neutron: number;
    }
}

export const Atom = ({ atom }: AtomProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // Scene setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#000000');

        // Camera setup
        const camera = new THREE.PerspectiveCamera(
            35,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.set(100, 100, 100);

        // Renderer setup
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        containerRef.current.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.maxDistance = 200;
        controls.minDistance = 20;

        // Lighting
        const mainLight = new THREE.PointLight('white', 100000);
        mainLight.position.set(100, 100, 100);
        scene.add(mainLight);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
        scene.add(ambientLight);

        // Create nucleus group
        const nucleusGroup = new THREE.Group();

        // Particle geometries and materials
        const particleGeometry = new THREE.SphereGeometry(0.8, 32, 32);
        const protonMaterial = new THREE.MeshStandardMaterial({
            color: '#ff4444',
            roughness: 0.4,
            metalness: 0.3
        });
        const neutronMaterial = new THREE.MeshStandardMaterial({
            color: '#ffffff',
            roughness: 0.4,
            metalness: 0.3
        });

        // Create nucleus (protons + neutrons)
        for (let i = 0; i < atom.proton + atom.neutron; i++) {
            const isProton = i < atom.proton;
            const particle = new THREE.Mesh(
                particleGeometry,
                isProton ? protonMaterial : neutronMaterial
            );

            // Position particles in a spherical arrangement
            const phi = Math.acos(-1 + (2 * i) / (atom.proton + atom.neutron));
            const theta = Math.sqrt((atom.proton + atom.neutron) * Math.PI) * phi;

            particle.position.set(
                1.5 * Math.cos(theta) * Math.sin(phi),
                1.5 * Math.sin(theta) * Math.sin(phi),
                1.5 * Math.cos(phi)
            );

            nucleusGroup.add(particle);
        }
        scene.add(nucleusGroup);

        // Create electrons with evenly distributed orbits
        const electronGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const electronMaterial = new THREE.MeshStandardMaterial({
            color: '#44aaff',
            roughness: 0.3,
            metalness: 0.8,
            emissive: '#44aaff',
            emissiveIntensity: 0.5
        });

        const electronOrbits: THREE.Group[] = [];
        const orbitRadius = 8;

        // Calculate angles for even distribution
        const orbitsPerLevel = Math.min(atom.electron, 8); // Max 8 electrons per level
        const angleStep = (Math.PI * 2) / orbitsPerLevel;

        for (let i = 0; i < atom.electron; i++) {
            const electron = new THREE.Mesh(electronGeometry, electronMaterial);
            const orbitGroup = new THREE.Group();

            // Create visible orbit line
            const orbitGeometry = new THREE.TorusGeometry(orbitRadius, 0.05, 16, 100);
            const orbitMaterial = new THREE.MeshBasicMaterial({
                color: '#666666',
                transparent: true,
                opacity: 0.3
            });
            const orbitLine = new THREE.Mesh(orbitGeometry, orbitMaterial);
            orbitGroup.add(orbitLine);

            // Position electron
            electron.position.x = orbitRadius;
            orbitGroup.add(electron);

            // Set orbit angles evenly
            const levelIndex = Math.floor(i / orbitsPerLevel);
            const orbitIndex = i % orbitsPerLevel;
            
            // Distribute orbits evenly
            orbitGroup.rotation.y = orbitIndex * angleStep;
            orbitGroup.rotation.x = levelIndex * Math.PI / 4;

            scene.add(orbitGroup);
            electronOrbits.push(orbitGroup);
        }

        // Animation
        const animate = () => {
            requestAnimationFrame(animate);

            // Rotate electron orbits
            electronOrbits.forEach((orbit, i) => {
                orbit.rotation.z += 0.02;
            });

            // Gentle nucleus rotation
            nucleusGroup.rotation.x += 0.001;
            nucleusGroup.rotation.y += 0.001;

            controls.update();
            renderer.render(scene, camera);
        };

        animate();

        // Handle window resize
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };

        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            containerRef.current?.removeChild(renderer.domElement);
            scene.clear();
        };
    }, [atom]);

    return <div ref={containerRef} style={{ width: '100%', height: '100%', border: "4px red solid", zIndex: "5" }} />;
};