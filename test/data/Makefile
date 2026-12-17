FILES=$(shell ls *.txt)

all: $(FILES:.txt=.dict)

%.dict: %.txt
	node ../../bin/compress.js $< $@
