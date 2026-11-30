type BannersProps = {
  validationMessage: string | null;
  writeError: string | null;
  loadError: "unreadable_local_data" | null;
  newerSaveNotice: boolean;
  noResults: boolean;
  onResetRequest?: () => void;
};

export function Banners({
  validationMessage,
  writeError,
  loadError,
  newerSaveNotice,
  noResults,
  onResetRequest,
}: BannersProps) {
  return (
    <div className="banners" aria-live="polite">
      {validationMessage ? (
        <p className="banner banner-error" role="alert">
          {validationMessage}
        </p>
      ) : null}
      {writeError ? (
        <p className="banner banner-error" role="alert">
          {writeError}
        </p>
      ) : null}
      {loadError ? (
        <div className="banner banner-warning" role="alert">
          <p>
            Some local notes could not be read. Readable notes are still listed.
            You can export the readable subset or reset the local library.
          </p>
          {onResetRequest ? (
            <button type="button" onClick={onResetRequest}>
              Reset local library…
            </button>
          ) : null}
        </div>
      ) : null}
      {newerSaveNotice ? (
        <p className="banner banner-info" role="status">
          A newer save exists in another tab. Your unsaved draft was left
          unchanged.
        </p>
      ) : null}
      {noResults ? (
        <p className="banner banner-info" role="status">
          No notes match the current search or filter.
        </p>
      ) : null}
    </div>
  );
}
