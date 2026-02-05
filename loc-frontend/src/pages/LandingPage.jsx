import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Globe, Clock, CheckCircle, Activity, Lock, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

export function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-slate-50">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-50/50 via-white to-emerald-50/30"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 sm:pt-24 sm:pb-20">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center rounded-full px-3 py-1 mb-6 text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 shadow-sm">
                            <span className="flex h-2 w-2 rounded-full bg-indigo-600 mr-2 animate-pulse"></span>
                            Next-Gen Trade Finance
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-slate-900 sm:text-6xl md:text-7xl mb-6 leading-tight">
                            Global Trade, <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-emerald-500">Secured & Simplified</span>
                        </h1>
                        <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-600 leading-relaxed mb-10">
                            Orchestrate Letters of Credit on a decentralized Fabric network.
                            Connect Buyers, Sellers, and Banks with immutable trust and real-time settlement.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link to="/register">
                                <Button size="lg" className="h-14 px-10 text-lg font-bold shadow-xl shadow-indigo-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                                    Get Started <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </Link>
                            <Link to="/login">
                                <Button variant="secondary" size="lg" className="h-14 px-10 text-lg font-bold bg-white border border-slate-200 hover:bg-slate-50 hover:-translate-y-1 transition-all duration-300">
                                    Log In
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
            </div>

            {/* Features Stats */}
            <div className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 gap-8 md:grid-cols-4 border-y border-slate-100 py-12">
                        <StatItem value="100%" label="Uptime Guarantee" />
                        <StatItem value="$0" label="Hidden Fees" />
                        <StatItem value="24/7" label="Ledger Auditing" />
                        <StatItem value="Global" label="Network Reach" />
                    </div>
                </div>
            </div>

            {/* Core Features */}
            <section className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase">Capabilities</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Why Choose ChainTrace?
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                            Built for enterprise reliability and speed.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        <FeatureCard
                            icon={<Shield className="h-8 w-8" />}
                            title="Immutable Security"
                            description="Cryptographically secure ledger ensures that once an LOC is issued, it cannot be tampered with."
                            color="bg-indigo-50 text-indigo-600"
                        />
                        <FeatureCard
                            icon={<Activity className="h-8 w-8" />}
                            title="Real-Time Transparency"
                            description="All parties view the same state of the transaction instantly. No more phone tag or email silos."
                            color="bg-emerald-50 text-emerald-600"
                        />
                        <FeatureCard
                            icon={<TrendingUp className="h-8 w-8" />}
                            title="Accelerated Settlement"
                            description="Automated smart contracts release payments immediately upon document verification."
                            color="bg-amber-50 text-amber-600"
                        />
                    </div>
                </div>
            </section>

            {/* Roles Section */}
            <section className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase">Ecosystem</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Who is it for?
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <RoleCard
                            role="Buyer"
                            description="Initiate trade, request LOCs, and track goods in real-time."
                            icon={<Globe className="w-6 h-6" />}
                        />
                        <RoleCard
                            role="Seller"
                            description="Receive guaranteed payments upon fulfilling shipment terms."
                            icon={<TrendingUp className="w-6 h-6" />}
                        />
                        <RoleCard
                            role="Issuer Bank"
                            description="Underwrite credit and manage risk with automated compliance."
                            icon={<Lock className="w-6 h-6" />}
                        />
                        <RoleCard
                            role="Verifier Bank"
                            description="Independently validate documents and ensure protocol adherence."
                            icon={<CheckCircle className="w-6 h-6" />}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}

function StatItem({ value, label }) {
    return (
        <div className="text-center px-4">
            <div className="text-4xl font-black text-slate-900 mb-1 tracking-tight">{value}</div>
            <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">{label}</div>
        </div>
    );
}

function FeatureCard({ icon, title, description, color }) {
    return (
        <div className="relative group p-8 bg-white rounded-2xl border border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${color} transition-transform group-hover:scale-110 duration-300`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">
                {title}
            </h3>
            <p className="text-slate-600 leading-relaxed">
                {description}
            </p>
        </div>
    );
}

function RoleCard({ role, description, icon }) {
    return (
        <Card className="hover:border-indigo-500/30 hover:shadow-xl transition-all duration-300 cursor-pointer group bg-white border-slate-200">
            <CardContent className="p-8">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        {icon}
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{role}</h4>
                <p className="text-sm text-slate-500 group-hover:text-slate-600 transition-colors leading-relaxed">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}
