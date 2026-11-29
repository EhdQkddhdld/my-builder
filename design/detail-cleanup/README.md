# v3.4.5 — approved UI cleanup and thumbnail management

Base main c1587e1a6015e572a0e62edcbca9ca21b6c29ef2; HTML blob aaab2535b5f7ab613689757090e5189ff1a20c49.

Remove redundant list/category heading row from detailed editor, restore header back button with existing Back contract, remove numbered body label prefixes, retain quickrail/subtabs/previous-next. Remove separate style management button; existing style-card long press opens original edit sheet, with thumbnail register/replace/remove using existing cardThumbs.write and style ID. Confirm removal, cancel leaves existing thumbnail intact. No schema, engine, generation, Android or API modifications. Preserve existing edit/delete and add-style flow. User approved implementation and QA; hold deployment pending verification of new thumbnail write entry path and approval. 
