import { useState } from "react";
import type { ApartmentMember, ApartmentStatus } from "@/lib/apartments/building-apartments";
import { useLanguage } from "@/lib/langs/language-provider";

export function ApartmentAssignmentFields({ members, selectedMembers = [], externalName, initialStatus = "vacant" }: { members: ApartmentMember[]; selectedMembers?: ApartmentMember[]; externalName?: string | null; initialStatus?: ApartmentStatus }) {
	const { t } = useLanguage();
	const [status, setStatus] = useState<ApartmentStatus>(initialStatus);

	return (
		<div className="space-y-4">
			<div>
				<label htmlFor="apartment-assignment-status" className="text-sm font-bold text-[#183d35]">{t.apartments.status}</label>
				<select id="apartment-assignment-status" name="assignmentStatus" value={status} onChange={(event) => setStatus(event.target.value as ApartmentStatus)} className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
					<option value="vacant">{t.apartments.statuses.vacant}</option>
					<option value="registered">{t.apartments.statuses.registered}</option>
					<option value="unregistered">{t.apartments.statuses.unregistered}</option>
				</select>
			</div>
			{status === "registered" && (
				<fieldset className="space-y-2">
					<legend className="mb-2 text-sm font-bold text-[#183d35]">{t.apartments.assignedMembers}</legend>
					<p className="text-xs text-[#5b6961]">{t.apartments.selectMembers}</p>
					{members.length === 0 && <p className="text-sm text-[#5b6961]">{t.apartments.noAvailableMembers}</p>}
					{members.map((member) => (
						<label key={member.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#dce5dd] p-3 text-sm text-[#1f2925]">
							<input type="checkbox" name="memberIds" value={member.id} defaultChecked={selectedMembers.some((selected) => selected.id === member.id)} className="size-4 accent-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]" />
							<bdi>{member.name || t.apartments.memberUnknown}</bdi>
						</label>
					))}
				</fieldset>
			)}
			{status === "unregistered" && (
				<div>
					<label htmlFor="apartment-external-name" className="text-sm font-bold text-[#183d35]">{t.apartments.externalName}</label>
					<input id="apartment-external-name" name="externalName" defaultValue={externalName ?? ""} required maxLength={120} dir="auto" className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]" />
				</div>
			)}
		</div>
	);
}
