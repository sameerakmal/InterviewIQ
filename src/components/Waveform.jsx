export default function Waveform() {
  const bars = [
    { delay: '0s', duration: '0.4s' },
    { delay: '0.1s', duration: '0.7s' },
    { delay: '0.2s', duration: '0.5s' },
    { delay: '0.05s', duration: '1.1s' },
    { delay: '0.15s', duration: '0.6s' },
  ]

  return (
    <div className="flex items-center justify-center gap-1 h-10">
      {bars.map((bar, i) => (
        <div
          key={i}
          style={{
            width: '4px',
            height: '32px',
            backgroundColor: '#38BDF8',
            borderRadius: '2px',
            transformOrigin: 'center',
            animation: `waveBar ${bar.duration} ${bar.delay} ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  )
}
