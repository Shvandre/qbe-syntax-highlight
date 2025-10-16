export function w $sieve(w %n, l %prime) {
    @start
    %cond1 =w csgtw %n, 0
    jnz %cond1, @if0, @skip0
    @if0
        storeb 0, %prime
    @skip0
    %cond2 =w csgtw %n, 1
    jnz %cond2, @if1, @skip1
    @if1
        %addr =l add %prime, 1
        storeb 0, %addr
    @skip1


    # Loop 1
    %i =w add 0, 2
    @initLoop
        %offset1 =l extsw %i
        %addr1 =l add %prime, %offset1
        storeb 1, %addr1
        %i =w add 1, %i
        %initLoopCond =w csltw %i, %n
        jnz %initLoopCond, @initLoop, @initLoopEnd

    @initLoopEnd

    %i =w add 0, 2


    # Loop 2

    @loopCond
    %loopCond =w csltw %i, %n
    jnz %loopCond, @body, @endloop
    @body
        %offset2 =l extsw %i
        %addr2 =l add %prime, %offset2
        %val =w loadsb %addr2
        %loopif =w ceqw %val, 0
        jnz %loopif, @loopExpr, @loopifbody
        @loopifbody
            %j =w mul %i, %i
            @innerCond
                %innerCond =w csltw %j, %n
                jnz %innerCond, @innerBody, @innerEnd
            @innerBody
                %offcet3 =l extsw %j
                %addr3 =l add %prime, %offcet3
                storeb 0, %addr3
            @innerExpr
                %j =w add %j, %i
                jmp @innerCond
            @innerEnd

        @loopExpr
        %i =w add %i, 1
        jmp @loopCond

    @endloop
    ret
}