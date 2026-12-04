export const CHARACTER_CHOICES=[['ghost','유령'],['fox','여우'],['rabbit','토끼'],['labrador','래브라도']]
export const isFoxFamily=character=>character==='fox'||character==='rabbit'
export const savedCharacter=value=>CHARACTER_CHOICES.some(([id])=>id===value)?value:'ghost'
