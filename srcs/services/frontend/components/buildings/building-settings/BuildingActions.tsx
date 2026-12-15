import { LogOut, Trash } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { Heading, action, danger, muted, outline, type SettingsText } from "./shared";

type ConfirmActionProps = {
	label: string;
	title: string;
	description: ReactNode;
	cancel: string;
	confirm: string;
	icon?: ReactNode;
	onConfirm: () => void;
};

export function ConfirmAction({
	label, title, description, cancel, confirm, icon, onConfirm,
}: ConfirmActionProps) {
	const id = useId();
	const dialog = useRef<HTMLDialogElement>(null);

	return (
		<>
			<button
				type="button"
				onClick={() => dialog.current?.showModal()}
				className={`${action} border border-[#873d2d] ${danger} hover:bg-[#fbf1ed]`}
			>
				{icon}{label}
			</button>
			<dialog
				ref={dialog}
				aria-labelledby={`${id}-title`}
				aria-describedby={`${id}-description`}
				className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#183d35] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6"
			>
				<h2 id={`${id}-title`} className="text-xl font-extrabold">{title}</h2>
				<p id={`${id}-description`} className={`mt-3 ${muted}`}>{description}</p>
				<form method="dialog" className="mt-6 flex flex-col-reverse gap-3 border-t border-[#dce5dd] pt-4 sm:flex-row sm:justify-end">
					<button type="submit" autoFocus className={outline}>{cancel}</button>
					<button
						type="button"
						onClick={() => {
							dialog.current?.close();
							onConfirm();
						}}
						className={`${action} bg-[#873d2d] text-white hover:bg-[#6f3024]`}
					>
						{confirm}
					</button>
				</form>
			</dialog>
		</>
	);
}

type Props = {
	buildingName: string;
	canDelete: boolean;
	canLeave: boolean;
	text: SettingsText;
	onStatus: (message: string) => void;
};

export default function BuildingActions({
	buildingName, canDelete, canLeave, text, onStatus,
}: Props) {
	const id = useId();
	const [before, after] = text.deleteDescription.split("{name}");
	const name = <bdi className="font-bold text-[#1f2925]">{buildingName}</bdi>;

	return (
		<section aria-labelledby={id} className="rounded-2xl border border-[#d9b6aa] bg-white p-5 sm:p-6">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<Heading id={id} title={text.dangerTitle} description={text.dangerIntro} />
				<div className="flex flex-wrap gap-3">
					{canLeave && (
						<ConfirmAction
							label="Leave building"
							title="Leave this building?"
							description={<>Are you sure you want to leave {name}? You will lose your membership in this building.</>}
							cancel={text.cancel}
							confirm="Confirm departure"
							icon={<LogOut aria-hidden="true" className="size-4 shrink-0" />}
							onConfirm={() => onStatus("Departure simulated. Your membership was not changed.")}
						/>
					)}
					{canDelete && (
						<ConfirmAction
							label={text.deleteBuilding}
							title={text.deleteTitle}
							description={after === undefined ? before : <>{before}{name}{after}</>}
							cancel={text.cancel}
							confirm={text.confirmDelete}
							icon={<Trash aria-hidden="true" className="size-4 shrink-0" />}
							onConfirm={() => onStatus(text.deleteSimulated)}
						/>
					)}
				</div>
			</div>
		</section>
	);
}
