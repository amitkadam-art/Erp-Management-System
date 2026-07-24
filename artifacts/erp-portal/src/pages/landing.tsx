import { Show } from "@clerk/react";
import { Redirect, Link } from "wouter";
import { motion } from "framer-motion";
import {
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  ClipboardCheck,
  DollarSign,
  Calendar,
  FileText,
  Bell,
  Settings,
  BarChart3,
  Shield,
  Zap,
  Globe,
  Clock,
  CheckCircle2,
  ArrowRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import heroImagePath from "@assets/generated_images/erp-hero.jpg";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const modules = [
  { name: "Student Management", icon: GraduationCap, desc: "Complete student lifecycle" },
  { name: "Faculty Management", icon: Users, desc: "Staff records & scheduling" },
  { name: "Department Management", icon: Building2, desc: "Organizational structure" },
  { name: "Course Management", icon: BookOpen, desc: "Curriculum planning" },
  { name: "Attendance Tracking", icon: ClipboardCheck, desc: "Real-time presence data" },
  { name: "Fee Management", icon: DollarSign, desc: "Billing & collections" },
  { name: "Leave Management", icon: Calendar, desc: "Leave requests & approvals" },
  { name: "Results & Grading", icon: FileText, desc: "Academic performance" },
  { name: "Notifications", icon: Bell, desc: "System-wide alerts" },
  { name: "Analytics Dashboard", icon: BarChart3, desc: "Data insights" },
  { name: "Security & Roles", icon: Shield, desc: "Access control" },
  { name: "Settings", icon: Settings, desc: "System configuration" },
];

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Built for speed with modern technology stack and optimized queries.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-grade encryption and role-based access control for all data.",
  },
  {
    icon: Globe,
    title: "Cloud Native",
    description: "Access from anywhere, anytime with automatic backups and updates.",
  },
  {
    icon: Clock,
    title: "Real-time Updates",
    description: "Instant notifications and live data synchronization across devices.",
  },
];

const stats = [
  { value: "10,000+", label: "Active Users" },
  { value: "500+", label: "Institutions" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Support" },
];

const testimonials = [
  {
    name: "Dr. Sarah Johnson",
    role: "Principal, Lincoln University",
    content: "EduERP transformed how we manage our institution. The automation alone saved us 20 hours per week.",
    rating: 5,
  },
  {
    name: "Michael Chen",
    role: "IT Director, Westside College",
    content: "Implementation was seamless and the support team is exceptional. Best investment we've made.",
    rating: 5,
  },
  {
    name: "Prof. Amanda Williams",
    role: "HOD Computer Science, Riverside",
    content: "Faculty love the intuitive interface. No training needed—everyone was productive from day one.",
    rating: 5,
  },
];

const faqs = [
  {
    question: "How long does implementation take?",
    answer: "Most institutions are fully operational within 2-4 weeks, including data migration and staff training.",
  },
  {
    question: "Is my data secure?",
    answer: "Yes. We use bank-grade encryption, regular security audits, and comply with all education data regulations.",
  },
  {
    question: "Can I customize the system?",
    answer: "Absolutely. EduERP is highly configurable with custom fields, workflows, and integration capabilities.",
  },
  {
    question: "What kind of support do you offer?",
    answer: "24/7 technical support, dedicated account managers, comprehensive documentation, and video tutorials.",
  },
];

export default function Landing() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <div className="min-h-screen bg-background">
          {/* Header */}
          <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={`${basePath}/logo.svg`} alt="EduERP" className="h-8 w-8" />
                <span className="text-xl font-bold">EduERP</span>
              </div>
              <nav className="hidden items-center gap-6 md:flex">
                <a href="#features" className="text-sm font-medium hover:text-primary">Features</a>
                <a href="#modules" className="text-sm font-medium hover:text-primary">Modules</a>
                <a href="#testimonials" className="text-sm font-medium hover:text-primary">Testimonials</a>
                <a href="#faq" className="text-sm font-medium hover:text-primary">FAQ</a>
              </nav>
              <div className="flex items-center gap-3">
                <Link href="/sign-in">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/sign-up">
                  <Button>Get Started</Button>
                </Link>
              </div>
            </div>
          </header>

          {/* Hero */}
          <section className="container py-20 md:py-32">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col justify-center"
              >
                <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Modern ERP for
                  <span className="text-primary"> Education</span>
                </h1>
                <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
                  A complete university management system designed for the modern institution.
                  Manage students, faculty, courses, attendance, fees, and more—all in one place.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/sign-up">
                    <Button size="lg" className="gap-2">
                      Start Free Trial <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline">
                    Watch Demo
                  </Button>
                </div>
                <p className="mt-6 text-sm text-muted-foreground">
                  No credit card required • 14-day free trial • Cancel anytime
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative"
              >
                <div className="overflow-hidden rounded-2xl border border-border shadow-2xl">
                  <img
                    src={heroImagePath}
                    alt="EduERP Dashboard"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </section>

          {/* Stats */}
          <section className="border-y border-border bg-muted/30 py-16">
            <div className="container">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="text-center"
                  >
                    <div className="mb-2 text-4xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Features */}
          <section id="features" className="container py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12 text-center"
            >
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Why Choose EduERP?
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Built from the ground up for educational institutions with features that matter.
              </p>
            </motion.div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                        <feature.icon className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Modules */}
          <section id="modules" className="border-y border-border bg-muted/30 py-20">
            <div className="container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-12 text-center"
              >
                <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                  26 Powerful Modules
                </h2>
                <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                  Everything you need to run a modern educational institution, integrated and ready to use.
                </p>
              </motion.div>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {modules.map((module, index) => (
                  <motion.div
                    key={module.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    className="glassmorphism group rounded-xl p-6 transition-all hover:scale-105 hover:shadow-lg"
                  >
                    <module.icon className="mb-3 h-8 w-8 text-primary transition-transform group-hover:scale-110" />
                    <h3 className="mb-1 font-semibold">{module.name}</h3>
                    <p className="text-sm text-muted-foreground">{module.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials */}
          <section id="testimonials" className="container py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12 text-center"
            >
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Trusted by Institutions Worldwide
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                See what education leaders are saying about EduERP.
              </p>
            </motion.div>
            <div className="grid gap-8 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div className="mb-4 flex gap-1">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                        ))}
                      </div>
                      <p className="mb-4 text-muted-foreground">"{testimonial.content}"</p>
                      <div>
                        <div className="font-semibold">{testimonial.name}</div>
                        <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="border-t border-border bg-muted/30 py-20">
            <div className="container max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-12 text-center"
              >
                <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                  Frequently Asked Questions
                </h2>
              </motion.div>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <motion.div
                    key={faq.question}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <h3 className="mb-2 flex items-start gap-3 text-lg font-semibold">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                          {faq.question}
                        </h3>
                        <p className="ml-8 text-muted-foreground">{faq.answer}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="container py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground"
            >
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Ready to Transform Your Institution?
              </h2>
              <p className="mx-auto mb-8 max-w-2xl text-lg opacity-90">
                Join hundreds of institutions already using EduERP to streamline operations and improve outcomes.
              </p>
              <Link href="/sign-up">
                <Button size="lg" variant="secondary" className="gap-2">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </section>

          {/* Footer */}
          <footer className="border-t border-border py-12">
            <div className="container">
              <div className="grid gap-8 md:grid-cols-4">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <img src={`${basePath}/logo.svg`} alt="EduERP" className="h-8 w-8" />
                    <span className="text-lg font-bold">EduERP</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Modern ERP for educational institutions.
                  </p>
                </div>
                <div>
                  <h3 className="mb-4 font-semibold">Product</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><a href="#features" className="hover:text-primary">Features</a></li>
                    <li><a href="#modules" className="hover:text-primary">Modules</a></li>
                    <li><a href="#" className="hover:text-primary">Pricing</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-4 font-semibold">Company</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><a href="#" className="hover:text-primary">About</a></li>
                    <li><a href="#" className="hover:text-primary">Blog</a></li>
                    <li><a href="#" className="hover:text-primary">Careers</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-4 font-semibold">Support</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><a href="#" className="hover:text-primary">Documentation</a></li>
                    <li><a href="#" className="hover:text-primary">Contact</a></li>
                    <li><a href="#" className="hover:text-primary">Status</a></li>
                  </ul>
                </div>
              </div>
              <div className="mt-12 border-t border-border pt-8 text-center text-sm text-muted-foreground">
                © 2024 EduERP. All rights reserved.
              </div>
            </div>
          </footer>
        </div>
      </Show>
    </>
  );
}
