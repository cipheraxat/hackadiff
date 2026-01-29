import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import Navbar from '../components/Navbar'

export const metadata = {
  title: 'Magic 30 Onboarding - Empowering Youth',
  description: 'Intelligent Onboarding Automation for Youth Empowerment',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container-fluid mt-4 px-4">
          {children}
        </main>
      </body>
    </html>
  )
}