import type { RefObject } from 'react';
import { Check } from 'lucide-react';
import {
    button,
    card,
    muted,
    type CreateBuildingTranslations,
    type SubmitStatus,
} from './create-building-shared';

type CreateBuildingControlsProps = {
    t: CreateBuildingTranslations;
    message: SubmitStatus | null;
    dialog: RefObject<HTMLDialogElement | null>;
    discard: () => void;
    submitting: boolean;
};

export default function CreateBuildingControls({
    t,
    message,
    dialog,
    discard,
    submitting,
}: CreateBuildingControlsProps) {
    return (
        <>
            <div className={card}>
                <div role="status">
                    {message && (
                        <p className="mb-4 rounded-xl bg-[#eef4ee] p-3 text-sm font-semibold">
                            {t[message]}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className={muted}>
                        {t.demoNote}
                    </p>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            className={button}
                            onClick={() => dialog.current?.showModal()}
                            disabled={submitting}
                        >
                            {t.cancel}
                        </button>

                        <button
                            type="submit"
                            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#183d35] px-5 text-sm font-bold text-white hover:bg-[#245f51] disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={submitting}
                        >
                            {submitting ? "Creating..." : t.submit}

                            <Check size={17} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>

            <dialog
                ref={dialog}
                aria-labelledby="discard-title"
                aria-describedby="discard-description"
                className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border border-[#dce5dd] bg-white p-6 backdrop:bg-[#183d35]/50"
            >
                <h2
                    id="discard-title"
                    className="text-lg font-extrabold text-[#183d35]"
                >
                    {t.discardTitle}
                </h2>

                <p
                    id="discard-description"
                    className={`mt-2 ${muted}`}
                >
                    {t.discardDescription}
                </p>

                <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        autoFocus
                        className={button}
                        onClick={() => dialog.current?.close()}
                    >
                        {t.keepEditing}
                    </button>

                    <button
                        type="button"
                        className={button}
                        onClick={discard}
                    >
                        {t.discard}
                    </button>
                </div>
            </dialog>
        </>
    );
}
