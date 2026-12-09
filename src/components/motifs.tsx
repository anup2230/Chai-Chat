/** Two interlinked rings: the ChaiChat mark. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden="true" fill="none" strokeWidth="2">
      <circle cx="14" cy="14" r="11" stroke="var(--color-rani)" />
      <circle cx="26" cy="14" r="11" stroke="var(--color-marigold)" />
    </svg>
  );
}

/** Line drawing of two people sharing chai, their steam meeting between them. */
export function CoupleChai({ className }: { className?: string }) {
  return (
    <svg
      viewBox="40 70 320 320"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="200" cy="128" r="46" fill="var(--color-marigold)" fillOpacity="0.28" stroke="none" />
      <path d="M182 204C174 190 192 182 184 168C178 156 196 150 200 136" strokeWidth="1.2" />
      <path d="M218 204C226 190 208 182 216 168C222 156 204 150 200 136" strokeWidth="1.2" />
      <path d="M148 104C160 110 166 122 165 134C165 140 168 146 174 154C171 158 167 159 165 160C167 163 168 166 165 168C167 171 166 175 162 176C163 182 160 188 152 190C146 192 142 196 142 204L144 232" />
      <path d="M148 104C128 92 100 98 90 122C80 146 88 172 104 188C112 196 114 210 108 226C102 242 96 256 100 272" />
      <circle cx="100" cy="110" r="14" />
      <path d="M150 140q6 4 11 0" />
      <circle cx="161" cy="127" r="1.8" fill="var(--color-rani)" stroke="none" />
      <path d="M126 168v6" /><circle cx="126" cy="178" r="3" />
      <path d="M144 232C150 270 128 300 96 330" />
      <path d="M144 232C152 240 160 244 166 248" />
      <path d="M118 372C134 336 150 296 168 252" /><path d="M140 376C154 340 166 300 178 258" />
      <path d="M170 212H194L190 246H174Z" />
      <path d="M172 222H192" stroke="var(--color-rani)" />
      <path d="M168 238C160 244 164 254 174 252" />
      <path d="M252 104C240 110 234 122 235 134C235 140 232 146 226 154C229 158 233 159 235 160C233 163 232 166 235 168C233 171 234 175 238 176C237 182 240 188 248 190C254 192 258 196 258 204L256 232" />
      <path d="M252 104C266 90 296 88 310 104C320 116 318 134 312 146C308 160 306 176 300 188C298 204 300 220 304 232" />
      <path d="M250 106C258 96 272 92 288 94" />
      <path d="M300 148c-8 -2 -10 14 -2 16" />
      <path d="M250 140q-5 4 -11 0" />
      <path d="M256 232C248 240 240 244 234 248" />
      <path d="M304 232C320 240 332 262 336 292" />
      <path d="M282 372C266 336 250 296 232 252" /><path d="M260 376C246 340 234 300 222 258" />
      <path d="M206 212H230L226 246H210Z" />
      <path d="M208 222H228" stroke="var(--color-rani)" />
      <path d="M232 238C240 244 236 254 226 252" />
    </svg>
  );
}
