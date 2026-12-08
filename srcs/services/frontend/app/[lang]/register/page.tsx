import { House, Eye, ArrowLeft, ArrowRight, EyeOff } from "lucide-react";

export default function RegisterPage()
{
	return (
		<main className="min-h-screen flex justify-center items-center bg-[#F7F8F3]">
			<div className="w-full max-w-181.25 min-h-137.5 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#D9DCD5] bg-white shadow-sm">
				<section className="relative h-full overflow-hidden">
					<img 
						src="/images/residential-hero.webp" alt="residence_img"
						className="h-full w-full object-cover absolute inset-0"
					/>
					<div className="absolute inset-0 bg-linear-to-t from-[#173c32]"/>
					<div className="absolute text-white bottom-7.5 left-8 right-8">
						<House size={30} strokeWidth={1.7} className="mb-4 border border-white/20 rounded-[10px] p-1.5 bg-white/10" />
						<h1 className="font-bold text-2xl">Feel a little more at<br/>home.</h1>
						<div className="w-10 h-0.75 bg-[#d69a7e] my-4" />
						<p className="text-[10px] text-white/80">
							A simpler way for residents, owners, and syndics to<br/>
							look after their building together.
						</p>
					</div>
				</section>
				<section>
					<div className="flex items-center gap-2 ml-8 mt-8 text-[#6B756D]">
					<ArrowLeft size={12} strokeWidth={2}/>
					<span  className="text-[10px] font-semibold">Back to home</span>
					</div>
					<div className="ml-8 mt-4">
						<h1 className="text-[#173C32] font-bold text-2xl">Create your account</h1>
						<p className="font-light text-[10px] mt-1">Your building community starts with a connection.</p>
					</div>
					<div className="ml-8 mt-4">
						<button className="w-[90%] h-8 text-[10px] font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2">
							<img
    							src="/images/google-logo.webp"
    							alt="Google"
    							className="w-4 h-4"
							/>
							Continue with Google
						</button>
					</div>
					<div className="ml-8 mt-5 flex gap-3">
						<div className="w-25 h-px bg-[#E5E7EB]"/>
						<span className="text-[8px] text-[#6B756D] font-semibold -mt-1.5">or continue with email</span>
						<div className="w-22.5 h-px bg-[#E5E7EB]"/>
					</div>
					<div className="ml-8 mt-5">
						<p className="text-[#173C32] text-[10px] font-semibold">Email address</p>
						<input 
							placeholder="you@example.com" type="email"
							className="mt-2 w-[90%] h-8  border-[#8d948f] border-[0.8px] rounded-lg text-[10px] pl-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1"
						/>
					</div>
					<div className="ml-8 mt-5">
						<p className="text-[#173C32] text-[10px] font-semibold">Password</p>
						<div className="relative">
							<input 
								type="password"
								className="mt-2 w-[90%] h-8 border-[#8d948f] border-[0.8px] rounded-lg text-[10px] pl-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1"
							/>
							<Eye
            					size={14}
            					strokeWidth={2}
            					className="absolute right-11 top-1/2 -translate-y-0.5 text-[#6B756D]"
        					/>
						</div>
						<p className="font-light text-[8px] mt-1">Use at least 8 characters, including one uppercase letter and one special<br/>character.</p>
					</div>
						<div className="ml-8 mt-5">
						<p className="text-[#173C32] text-[10px] font-semibold">Confirm password</p>
						<div className="relative">
							<input 
								type="password"
								className="mt-2 w-[90%] h-8 border-[#8d948f] border-[0.8px] rounded-lg text-[10px] pl-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1"
							/>
							<EyeOff
            					size={14}
            					strokeWidth={2}
            					className="absolute right-11 top-1/2 -translate-y-0.5 text-[#6B756D]"
        					/>
						</div>
					</div>
					<div className="ml-8 mt-5">
						<button 
							type="submit"
							className="w-[90%] h-8 text-[10px] font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white">
							Create account
							<ArrowRight size={12} strokeWidth={2}/>
						</button>
					</div>
				</section>
			</div>
		</main>
	);
}
