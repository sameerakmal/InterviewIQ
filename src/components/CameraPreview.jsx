export default function CameraPreview({ videoRef, tracking, modelLoading, cameraError }) {
  if (cameraError) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="relative rounded-xl overflow-hidden border-2 border-[#334155] bg-[#0F172A] shadow-xl"
        style={{ width: 160, height: 112 }}>
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-full h-full object-cover scale-x-[-1]"
        />

        {/* Status overlay */}
        <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1">
          {modelLoading ? (
            <span className="text-[10px] text-[#94A3B8] bg-black/60 px-1.5 py-0.5 rounded">
              Loading model...
            </span>
          ) : tracking ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-[10px] text-[#10B981] bg-black/60 px-1.5 py-0.5 rounded">
                Tracking
              </span>
            </>
          ) : (
            <span className="text-[10px] text-[#94A3B8] bg-black/60 px-1.5 py-0.5 rounded">
              Camera on
            </span>
          )}
        </div>

        {/* Eye icon badge */}
        <div className="absolute top-1.5 right-1.5">
          <span className="text-[10px] bg-black/60 px-1.5 py-0.5 rounded text-[#38BDF8]">👁</span>
        </div>
      </div>
    </div>
  )
}
