import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import { ROSTER_FOLDER_SHEETS } from "@/data/mutantData"

export default function FrostedFolderLookbookDemo() {
  return (
    <FrostedFolderLookbook
      title="Dossier 01"
      subtitle="Team Mutant · Pro Roster"
      line="Dehradun · MFN 19 & LFC-3"
      footer="Forged in the hills"
      wordmark="MUTANT"
      sheets={ROSTER_FOLDER_SHEETS}
      openLabel="Unclip fighter dossier"
      closeLabel="Seal fighter dossier"
      tint="#b8b2a6"
      paper="#ebe7df"
      background="#09090b"
      height="540px"
    />
  )
}
