import { useRef, useState } from 'react'
import { Play } from 'lucide-react'

// דוגמה אחת של הסטודיו ליד כלי במגרש. הסרטון נטען רק בלחיצה.
export default function StudioExample({
  id,
  title,
  text,
  light,
}: {
  id: string
  title: string
  text: string
  light?: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)

  const start = () => {
    document.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
      if (v !== ref.current) v.pause()
    })
    setOn(true)
    requestAnimationFrame(() => void ref.current?.play().catch(() => undefined))
  }

  return (
    <div
      data-studio-example={id}
      className={`mt-6 flex min-w-0 items-center gap-4 rounded-3xl p-4 ring-1 ${
        light ? 'bg-noga-night/[0.04] ring-noga-night/10' : 'bg-white/[0.06] ring-white/10'
      }`}
    >
      <div className="relative aspect-[9/16] w-28 shrink-0 overflow-hidden rounded-2xl bg-black shadow-lg sm:w-36">
        {on ? (
          <video
            ref={ref}
            src={`/showcase/${id}.mp4`}
            poster={`/showcase/${id}.jpg`}
            controls
            playsInline
            preload="none"
            className="h-full w-full object-cover"
          />
        ) : (
          <button type="button" onClick={start} aria-label={`לצפייה: ${title}`} className="group block h-full w-full">
            <img
              src={`/showcase/${id}.jpg`}
              alt=""
              loading="lazy"
              width={540}
              height={960}
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-end justify-center bg-black/10 pb-3 transition group-hover:bg-black/0">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-noga-night shadow-lg">
                <Play className="h-5 w-5 translate-x-[1px]" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="min-w-0">
        <p className={`text-xs font-bold ${light ? 'text-noga-night/60' : 'text-white/60'}`}>כשהסטודיו עושה את זה</p>
        <h3 className={`mt-1 text-lg font-extrabold leading-tight ${light ? 'text-noga-night' : 'text-white'}`}>
          {title}
        </h3>
        <p className={`mt-1 text-sm leading-relaxed ${light ? 'text-noga-night/70' : 'text-white/75'}`}>{text}</p>
      </div>
    </div>
  )
}
