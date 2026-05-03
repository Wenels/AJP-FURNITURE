import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/context/AuthContext'
import Button from '@/components/Button'
import toast from 'react-hot-toast'

export default function AffiliateSignupPage() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  async function handleJoin() {
    if (!user) return
    setLoading(true)
    const referralCode = `AJP${user.id.slice(0,6).toUpperCase()}`

    const { error } = await supabase.from('affiliates').insert({
      user_id:       user.id,
      referral_code: referralCode,
    })

    if (error) {
      toast.error(error.message)
    } else {
      // Update user role
      await supabase.from('users').update({ role: 'affiliate' }).eq('id', user.id)
      toast.success('Welcome to the AJP Affiliate programme!')
      navigate('/affiliate/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold mb-4">Join our Affiliate Programme</h1>
      <p className="text-lg mb-10" style={{ color: 'var(--color-muted)' }}>
        Earn commissions by referring customers to AJP Furniture. Get paid directly to your M-Pesa.
      </p>
      <div className="grid sm:grid-cols-3 gap-6 mb-12 text-left">
        {[
          { icon: '🔗', title: 'Share your link', desc: 'Get a unique referral code to share with friends and family.' },
          { icon: '💰', title: 'Earn commissions', desc: 'Earn up to 10% on every successful order placed through your link.' },
          { icon: '📱', title: 'Get paid via M-Pesa', desc: 'Withdraw your earnings directly to your Safaricom number.' },
        ].map(item => (
          <div key={item.title} className="rounded-xl border p-5"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-semibold mb-2">{item.title}</h3>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{item.desc}</p>
          </div>
        ))}
      </div>
      <Button size="lg" isLoading={loading} onClick={handleJoin}>
        Join the programme — it's free
      </Button>
    </div>
  )
}
