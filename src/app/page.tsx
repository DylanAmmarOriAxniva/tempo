import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, Calendar, Brain, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-tempo-cream via-tempo-sand/30 to-tempo-lavender/10">
      <div className="mx-auto max-w-lg px-6 pt-16 pb-12 safe-top">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-tempo-lavender to-tempo-mint shadow-soft mb-6">
            <Sparkles size={36} className="text-white" />
          </div>
          <h1 className="font-display text-4xl font-bold text-tempo-night mb-3">Tempo</h1>
          <p className="text-tempo-dusk/70 text-lg leading-relaxed">
            Asisten hidup AI yang membantu kamu menyeimbangkan kuliah, UKM, kerja, sosial, dan me-time.
          </p>
        </div>

        <div className="space-y-4 mb-12">
          {[
            { icon: Brain, title: 'AI Energy Planner', desc: 'Pelajari pola energimu, dapatkan slot waktu terbaik' },
            { icon: Heart, title: 'Balance Checker', desc: 'Analisis komposisi waktu mingguan' },
            { icon: Calendar, title: 'Smart Scheduling', desc: 'Jadwal terkunci vs fleksibel dengan resolusi konflik AI' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 bg-white/60 rounded-tempo p-4 shadow-card">
              <div className="p-2 rounded-xl bg-tempo-lavender/20 text-tempo-lavender">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-medium text-tempo-night">{title}</h3>
                <p className="text-sm text-tempo-dusk/60">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <Link href="/login">
          <Button size="lg" className="w-full text-base">
            Mulai dengan Tempo
          </Button>
        </Link>

        <p className="text-center text-xs text-tempo-dusk/40 mt-6">
          Gratis untuk memulai · Premium untuk fitur AI lengkap
        </p>
      </div>
    </div>
  );
}
