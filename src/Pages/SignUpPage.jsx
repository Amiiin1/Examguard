import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import AuthCard from '../Components/AuthCard'
import InputField from '../Components/InputField'
import PasswordInput from '../Components/PasswordInput'
import RoleSelector from '../Components/RoleSelector'
import Button from '../Components/Button'
import Alert from '../Components/Alert'

export default function SignUpPage() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('student')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setServerError('')
  }

  const validate = () => {
    const newErrors = {}

    if (!form.name.trim()) newErrors.name = 'Name is required.'
    else if (form.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters.'

    if (!form.email.trim()) newErrors.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email address.'

    if (!form.password) newErrors.password = 'Password is required.'
    else if (form.password.length < 8) newErrors.password = 'Password must be at least 8 characters.'
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      newErrors.password = 'Use at least one letter and one number.'

    if (!form.confirmPassword) newErrors.confirmPassword = 'Please confirm your password.'
    else if (form.confirmPassword !== form.password) newErrors.confirmPassword = 'Passwords do not match.'

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    try {
      await signup({ name: form.name, email: form.email, password: form.password, role })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="It only takes a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link>
        </>
      }
    >
      <Alert message={serverError} />

      <form onSubmit={handleSubmit} noValidate>
        <RoleSelector value={role} onChange={setRole} />

        <InputField label="Full name" id="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="John Doe" autoComplete="name" />
        <InputField label="Email" id="email" type="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="you@university.edu" autoComplete="email" />
        <PasswordInput id="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
        <PasswordInput label="Confirm password" id="confirmPassword" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} autoComplete="new-password" />

        <div className="mt-2">
          <Button type="submit" loading={loading} loadingText="Creating account...">Sign Up</Button>
        </div>
      </form>
    </AuthCard>
  )
}