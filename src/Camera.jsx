import { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";

export default function CameraApp() {

    const webcamRef = useRef(null);
    const mediaRecorderRef = useRef(null);

    const [image, setImage] = useState(null);
    const [videoURL, setVideoURL] = useState(null);
    const [recording, setRecording] = useState(false);
    const [timer, setTimer] = useState(0);

    const [gallery, setGallery] = useState([]);
    const [filter, setFilter] = useState("none");

    const filters = [
        { name: "Normal", value: "none" },
        { name: "Grayscale", value: "grayscale(100%)" },
        { name: "Sepia", value: "sepia(80%)" },
        { name: "Contrast", value: "contrast(150%)" },
        { name: "Brightness", value: "brightness(150%)" }
    ];

    const videoConstraints = {
        facingMode: "user"
    };

    // Load gallery from local storage
    useEffect(() => {

        const saved = localStorage.getItem("camera-gallery");

        if (saved) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setGallery(JSON.parse(saved));
        }

    }, []);

    // Save gallery
    useEffect(() => {

        localStorage.setItem("camera-gallery", JSON.stringify(gallery));

    }, [gallery]);

    // timer
    useEffect(() => {

        let interval;

        if (recording) {

            interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);

        }

        return () => clearInterval(interval);

    }, [recording]);

    // Capture Photo
    const capturePhoto = () => {

        const img = webcamRef.current.getScreenshot();

        setImage(img);

        setGallery(prev => [
            ...prev,
            { type: "image", src: img }
        ]);

    };

    // Start Recording
    const startRecording = () => {

        setRecording(true);
        setTimer(0);

        const stream = webcamRef.current.stream;

        const mediaRecorder = new MediaRecorder(stream);

        mediaRecorderRef.current = mediaRecorder;

        const chunks = [];

        mediaRecorder.ondataavailable = e => {
            if (e.data.size > 0) {
                chunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {

            const blob = new Blob(chunks, { type: "video/webm" });

            const url = URL.createObjectURL(blob);

            setVideoURL(url);

            setGallery(prev => [
                ...prev,
                { type: "video", src: url }
            ]);

        };

        mediaRecorder.start();

    };

    const stopRecording = () => {

        setRecording(false);

        mediaRecorderRef.current.stop();

    };

    const downloadFile = (src) => {

        const link = document.createElement("a");

        link.href = src;

        link.download = "media";

        link.click();

    };

    const deleteItem = (i) => {

        const newGallery = [...gallery];

        newGallery.splice(i, 1);

        setGallery(newGallery);

    };

    return (

        <div className="min-h-screen bg-black text-white flex flex-col items-center">

            <h1 className="text-2xl mt-4 font-bold">
                Camera App
            </h1>

            {/* Camera */}

            <div className="relative mt-4">

                <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={videoConstraints}
                    style={{ filter: filter }}
                    className="rounded-xl w-87.5"
                />

                {/* Recording indicator */}

                {recording && (

                    <div className="absolute top-2 left-2 flex items-center gap-2">

                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>

                        <span>{timer}s</span>

                    </div>

                )}

            </div>

            {/* Controls */}

            <div className="flex gap-4 mt-5">

                <button
                    onClick={capturePhoto}
                    className="bg-blue-500 px-4 py-2 rounded-lg">
                    📸
                </button>

                {!recording ? (

                    <button
                        onClick={startRecording}
                        className="bg-red-500 px-4 py-2 rounded-lg">
                        🎥
                    </button>

                ) : (

                    <button
                        onClick={stopRecording}
                        className="bg-gray-600 px-4 py-2 rounded-lg">
                        ⏹
                    </button>

                )}

            </div>

            {/* Filters */}

            <div className="flex gap-3 mt-4 flex-wrap justify-center">

                {filters.map((f, i) => (

                    <button
                        key={i}
                        onClick={() => setFilter(f.value)}
                        className="bg-gray-700 px-3 py-1 rounded">
                        {f.name}
                    </button>

                ))}

            </div>

            {/* Preview */}

            {image && (

                <div className="mt-6">

                    <img
                        src={image}
                        alt="capture"
                        className="w-60 rounded-lg" />

                    <button
                        onClick={() => downloadFile(image)}
                        className="block mt-2 bg-green-500 px-3 py-1 rounded">
                        Download
                    </button>

                </div>

            )}

            {videoURL && (

                <div className="mt-6">

                    <video
                        src={videoURL}
                        controls
                        className="w-60 rounded-lg" />

                    <button
                        onClick={() => downloadFile(videoURL)}
                        className="block mt-2 bg-green-500 px-3 py-1 rounded">
                        Download
                    </button>

                </div>

            )}

            {/* Gallery */}

            <div className="mt-8 w-full max-w-md">

                <h2 className="text-xl mb-3">Gallery</h2>

                <div className="grid grid-cols-3 gap-2">

                    {gallery.map((item, i) => (

                        <div key={i} className="bg-gray-800 p-1 rounded">

                            {item.type === "image" ? (

                                <img src={item.src} className="rounded" />

                            ) : (

                                <video src={item.src} className="rounded" />

                            )}

                            <div className="flex justify-between mt-1 text-xs">

                                <button
                                    onClick={() => downloadFile(item.src)}
                                    className="bg-green-500 px-1 rounded">
                                    Save
                                </button>

                                <button
                                    onClick={() => deleteItem(i)}
                                    className="bg-red-500 px-1 rounded">
                                    Del
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>

    );

}